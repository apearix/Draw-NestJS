import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { generateSlug } from '../../common/utils/slug.util';
import { IllustrationStatus, Tag } from '../../entities';

export interface TagSummary {
  id: number;
  name: string;
  slug: string;
  count: number;
}

@Injectable()
export class TagsService {
  constructor(
    @InjectRepository(Tag)
    private readonly tagRepo: Repository<Tag>,
  ) {}

  async findPopular(q?: string, limit = 30): Promise<TagSummary[]> {
    const safeLimit = Math.min(Math.max(Number(limit) || 30, 1), 100);
    const qb = this.tagRepo
      .createQueryBuilder('t')
      .innerJoin('t.illustration_tags', 'it')
      .innerJoin(
        'it.illustration',
        'i',
        'i.status = :status',
        { status: IllustrationStatus.APPROVED },
      )
      .select('t.id', 'id')
      .addSelect('t.name', 'name')
      .addSelect('t.slug', 'slug')
      .addSelect('COUNT(DISTINCT i.id)::int', 'count')
      .groupBy('t.id')
      .orderBy('count', 'DESC')
      .addOrderBy('t.name', 'ASC')
      .limit(safeLimit);

    if (q && q.trim()) {
      qb.where('t.name ILIKE :q', { q: `%${q.trim()}%` });
    }

    const rows = await qb.getRawMany<{
      id: number;
      name: string;
      slug: string;
      count: number;
    }>();

    return rows.map((r) => ({
      id: Number(r.id),
      name: r.name,
      slug: r.slug,
      count: Number(r.count),
    }));
  }

  async findOrCreateTags(rawTags: string[]): Promise<Tag[]> {
    const normalizedNames = Array.from(
      new Set(
        rawTags
          .map((t) => t.trim().toLowerCase())
          .filter((t) => t.length > 0)
          .slice(0, 8),
      ),
    );

    if (normalizedNames.length === 0) return [];

    const results: Tag[] = [];
    for (const name of normalizedNames) {
      const slug = generateSlug(name);
      if (!slug) continue;

      let tag = await this.tagRepo.findOne({ where: { slug } });
      if (!tag) {
        tag = this.tagRepo.create({
          name: name.slice(0, 50),
          slug: slug.slice(0, 60),
        });
        tag = await this.tagRepo.save(tag);
      }
      results.push(tag);
    }

    return results;
  }
}
