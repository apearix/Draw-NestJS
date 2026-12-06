import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as crypto from 'crypto';
import { DataSource, In, Repository } from 'typeorm';
import { generateSlug } from '../../common/utils/slug.util';
import {
  Category,
  Illustration,
  IllustrationStatus,
  IllustrationTag,
  Like,
  Tag,
} from '../../entities';
import { SvgProcessorService } from '../svg-processor/svg-processor.service';
import { TagsService } from '../tags/tags.service';
import {
  CreateIllustrationDto,
  QueryIllustrationsDto,
} from './dto/illustration.dto';

export interface SerializedIllustration {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  sanitized_svg: string;
  dynamic_color_hex: string;
  view_box: string;
  style: string;
  status: string;
  rejection_reason: string | null;
  copies_count: number;
  downloads_count: number;
  likes_count: number;
  is_liked: boolean;
  created_at: Date;
  category: {
    id: number;
    name: string;
    slug: string;
    icon_name: string;
  };
  author: {
    id: string;
    name: string;
    username: string;
    avatar_url: string | null;
    github_url: string | null;
  };
  tags: {
    id: number;
    name: string;
    slug: string;
  }[];
}

const METRIC_DEDUP_TTL_MS = 60_000;

@Injectable()
export class IllustrationsService {
  private readonly metricDedup = new Map<string, number>();

  constructor(
    @InjectRepository(Illustration)
    private readonly illustrationRepo: Repository<Illustration>,
    @InjectRepository(Category)
    private readonly categoryRepo: Repository<Category>,
    @InjectRepository(IllustrationTag)
    private readonly illustrationTagRepo: Repository<IllustrationTag>,
    @InjectRepository(Like)
    private readonly likeRepo: Repository<Like>,
    private readonly dataSource: DataSource,
    private readonly svgProcessor: SvgProcessorService,
    private readonly tagsService: TagsService,
  ) {}

  async findPublicFeed(query: QueryIllustrationsDto, currentUserId?: string) {
    const page = query.page || 1;
    const limit = query.limit || 24;
    const skip = (page - 1) * limit;

    const qb = this.illustrationRepo
      .createQueryBuilder('i')
      .innerJoinAndSelect('i.category', 'c')
      .innerJoinAndSelect('i.author', 'u')
      .where('i.status = :status', { status: IllustrationStatus.APPROVED });

    if (query.q && query.q.trim()) {
      const search = `%${query.q.trim()}%`;
      qb.andWhere(
        `(i.title ILIKE :search OR EXISTS (
          SELECT 1 FROM illustration_tags it
          INNER JOIN tags t ON t.id = it.tag_id
          WHERE it.illustration_id = i.id AND t.name ILIKE :search
        ))`,
        { search },
      );
    }

    if (query.category && query.category.trim()) {
      const cat = query.category.trim();
      if (/^\d+$/.test(cat)) {
        qb.andWhere('i.category_id = :catId', { catId: Number(cat) });
      } else {
        qb.andWhere('c.slug = :catSlug', { catSlug: cat });
      }
    }

    if (query.style) {
      qb.andWhere('i.style = :style', { style: query.style });
    }

    if (query.tag && query.tag.trim()) {
      qb.andWhere(
        `EXISTS (
          SELECT 1 FROM illustration_tags it
          INNER JOIN tags t ON t.id = it.tag_id
          WHERE it.illustration_id = i.id AND t.slug = :tagSlug
        )`,
        { tagSlug: query.tag.trim().toLowerCase() },
      );
    }

    switch (query.sort) {
      case 'newest':
        qb.orderBy('i.created_at', 'DESC');
        break;
      case 'most_liked':
        qb.orderBy('i.likes_count', 'DESC').addOrderBy('i.created_at', 'DESC');
        break;
      case 'most_copied':
      case 'popular':
      default:
        qb.orderBy('i.copies_count', 'DESC').addOrderBy('i.created_at', 'DESC');
        break;
    }

    qb.skip(skip).take(limit);

    const [items, total] = await qb.getManyAndCount();
    const serialized = await this.hydrateRelations(items, currentUserId);

    return {
      items: serialized,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    };
  }

  async findBySlug(slug: string, currentUserId?: string) {
    const item = await this.illustrationRepo.findOne({
      where: { slug, status: IllustrationStatus.APPROVED },
      relations: { category: true, author: true },
    });

    if (!item) {
      throw new NotFoundException('Illustration not found.');
    }

    const [serialized] = await this.hydrateRelations([item], currentUserId);

    const similarRaw = await this.illustrationRepo
      .createQueryBuilder('i')
      .innerJoinAndSelect('i.category', 'c')
      .innerJoinAndSelect('i.author', 'u')
      .where('i.status = :status', { status: IllustrationStatus.APPROVED })
      .andWhere('i.id != :id', { id: item.id })
      .andWhere('i.category_id = :catId', { catId: item.category_id })
      .orderBy('i.copies_count', 'DESC')
      .addOrderBy('i.created_at', 'DESC')
      .take(6)
      .getMany();

    const similar = await this.hydrateRelations(similarRaw, currentUserId);

    return {
      illustration: serialized,
      similar,
    };
  }

  async create(
    dto: CreateIllustrationDto,
    authorId: string,
    fileBuffer?: Buffer,
  ): Promise<SerializedIllustration> {
    const rawSvg = fileBuffer ? fileBuffer.toString('utf8') : dto.svg || '';
    if (!rawSvg.trim()) {
      throw new BadRequestException(
        'Please upload an .svg file or paste raw SVG markup.',
      );
    }

    const category = await this.categoryRepo.findOne({
      where: { id: dto.category_id, is_active: true },
    });
    if (!category) {
      throw new BadRequestException('Selected category does not exist.');
    }

    const processed = this.svgProcessor.process(rawSvg, dto.dynamic_color_hex);
    const slug = await this.generateUniqueSlug(dto.title);
    const tags = await this.tagsService.findOrCreateTags(dto.tags || []);

    const savedId = await this.dataSource.transaction(async (manager) => {
      const entity = manager.create(Illustration, {
        title: dto.title.trim(),
        slug,
        description: dto.description?.trim() || null,
        sanitized_svg: processed.sanitizedSvg,
        dynamic_color_hex: processed.dynamicColorHex,
        view_box: processed.viewBox,
        style: dto.style,
        status: IllustrationStatus.PENDING,
        category_id: category.id,
        author_id: authorId,
      });

      const saved = await manager.save(Illustration, entity);

      if (tags.length > 0) {
        const joinRows = tags.map((tag) =>
          manager.create(IllustrationTag, {
            illustration_id: saved.id,
            tag_id: tag.id,
          }),
        );
        await manager.save(IllustrationTag, joinRows);
      }

      return saved.id;
    });

    const loaded = await this.illustrationRepo.findOneOrFail({
      where: { id: savedId },
      relations: { category: true, author: true },
    });

    const [serialized] = await this.hydrateRelations([loaded], authorId);
    return serialized;
  }

  async recordMetric(
    illustrationId: string,
    type: 'copy' | 'download',
    clientIp: string,
  ): Promise<{ counted: boolean }> {
    const now = Date.now();
    for (const [k, exp] of this.metricDedup.entries()) {
      if (exp <= now) this.metricDedup.delete(k);
    }

    const ipHash = crypto
      .createHash('sha256')
      .update(clientIp || 'unknown')
      .digest('hex')
      .slice(0, 16);
    const dedupKey = `${ipHash}:${illustrationId}:${type}`;

    if (this.metricDedup.has(dedupKey)) {
      return { counted: false };
    }

    const column = type === 'copy' ? 'copies_count' : 'downloads_count';
    const result = await this.illustrationRepo
      .createQueryBuilder()
      .update(Illustration)
      .set({ [column]: () => `"${column}" + 1` })
      .where('id = :id AND status = :status', {
        id: illustrationId,
        status: IllustrationStatus.APPROVED,
      })
      .execute();

    if (!result.affected) {
      throw new NotFoundException('Approved illustration not found.');
    }

    this.metricDedup.set(dedupKey, now + METRIC_DEDUP_TTL_MS);
    return { counted: true };
  }

  async toggleLike(
    illustrationId: string,
    userId: string,
  ): Promise<{ liked: boolean; likes_count: number }> {
    return this.dataSource.transaction(async (manager) => {
      const illustration = await manager.findOne(Illustration, {
        where: { id: illustrationId, status: IllustrationStatus.APPROVED },
      });
      if (!illustration) {
        throw new NotFoundException('Approved illustration not found.');
      }

      const existing = await manager.findOne(Like, {
        where: { user_id: userId, illustration_id: illustrationId },
      });

      let liked: boolean;
      if (existing) {
        await manager.delete(Like, {
          user_id: userId,
          illustration_id: illustrationId,
        });
        await manager
          .createQueryBuilder()
          .update(Illustration)
          .set({ likes_count: () => 'GREATEST("likes_count" - 1, 0)' })
          .where('id = :id', { id: illustrationId })
          .execute();
        liked = false;
      } else {
        await manager.insert(Like, {
          user_id: userId,
          illustration_id: illustrationId,
        });
        await manager
          .createQueryBuilder()
          .update(Illustration)
          .set({ likes_count: () => '"likes_count" + 1' })
          .where('id = :id', { id: illustrationId })
          .execute();
        liked = true;
      }

      const updated = await manager.findOneOrFail(Illustration, {
        where: { id: illustrationId },
        select: { id: true, likes_count: true },
      });

      return { liked, likes_count: updated.likes_count };
    });
  }

  async hydrateRelations(
    items: Illustration[],
    currentUserId?: string,
  ): Promise<SerializedIllustration[]> {
    if (items.length === 0) return [];
    const ids = items.map((i) => i.id);

    const tagRows = await this.illustrationTagRepo
      .createQueryBuilder('it')
      .innerJoinAndSelect('it.tag', 't')
      .where('it.illustration_id IN (:...ids)', { ids })
      .getMany();

    const tagsByIllus = new Map<string, Tag[]>();
    for (const row of tagRows) {
      const list = tagsByIllus.get(row.illustration_id) || [];
      list.push(row.tag);
      tagsByIllus.set(row.illustration_id, list);
    }

    const likedSet = new Set<string>();
    if (currentUserId) {
      const likes = await this.likeRepo.find({
        where: {
          user_id: currentUserId,
          illustration_id: In(ids),
        },
        select: { illustration_id: true },
      });
      for (const like of likes) {
        likedSet.add(like.illustration_id);
      }
    }

    return items.map((item) => ({
      id: item.id,
      title: item.title,
      slug: item.slug,
      description: item.description,
      sanitized_svg: item.sanitized_svg,
      dynamic_color_hex: item.dynamic_color_hex,
      view_box: item.view_box,
      style: item.style,
      status: item.status,
      rejection_reason: item.rejection_reason,
      copies_count: item.copies_count,
      downloads_count: item.downloads_count,
      likes_count: item.likes_count,
      is_liked: likedSet.has(item.id),
      created_at: item.created_at,
      category: {
        id: item.category.id,
        name: item.category.name,
        slug: item.category.slug,
        icon_name: item.category.icon_name,
      },
      author: {
        id: item.author.id,
        name: item.author.name,
        username: item.author.username,
        avatar_url: item.author.avatar_url,
        github_url: item.author.github_url,
      },
      tags: (tagsByIllus.get(item.id) || []).map((t) => ({
        id: t.id,
        name: t.name,
        slug: t.slug,
      })),
    }));
  }

  private async generateUniqueSlug(title: string): Promise<string> {
    const base = (generateSlug(title) || 'illustration').slice(0, 140);
    const existing = await this.illustrationRepo.findOne({
      where: { slug: base },
      select: { id: true },
    });
    if (!existing) return base;

    const suffix = crypto.randomBytes(3).toString('hex');
    return `${base}-${suffix}`;
  }
}
