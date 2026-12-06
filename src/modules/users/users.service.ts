import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Illustration, IllustrationStatus, Like, User } from '../../entities';
import { IllustrationsService } from '../illustrations/illustrations.service';
import { UpdateProfileDto } from './dto/user.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    @InjectRepository(Illustration)
    private readonly illustrationRepo: Repository<Illustration>,
    @InjectRepository(Like)
    private readonly likeRepo: Repository<Like>,
    private readonly illustrationsService: IllustrationsService,
  ) {}

  async getPublicProfile(
    username: string,
    page = 1,
    limit = 24,
    currentUserId?: string,
  ) {
    const user = await this.userRepo.findOne({
      where: { username: username.trim().toLowerCase() },
    });

    if (!user) {
      throw new NotFoundException('Creator profile not found.');
    }

    const safePage = Math.max(1, page);
    const safeLimit = Math.min(Math.max(1, limit), 48);

    const statsRow = await this.illustrationRepo
      .createQueryBuilder('i')
      .select('COUNT(*)::int', 'approved_count')
      .addSelect('COALESCE(SUM(i.copies_count), 0)::int', 'total_copies')
      .addSelect('COALESCE(SUM(i.downloads_count), 0)::int', 'total_downloads')
      .where('i.author_id = :authorId AND i.status = :status', {
        authorId: user.id,
        status: IllustrationStatus.APPROVED,
      })
      .getRawOne<{
        approved_count: number;
        total_copies: number;
        total_downloads: number;
      }>();

    const [items, total] = await this.illustrationRepo.findAndCount({
      where: { author_id: user.id, status: IllustrationStatus.APPROVED },
      relations: { category: true, author: true },
      order: { created_at: 'DESC' },
      skip: (safePage - 1) * safeLimit,
      take: safeLimit,
    });

    const serialized = await this.illustrationsService.hydrateRelations(
      items,
      currentUserId,
    );

    return {
      user: {
        id: user.id,
        name: user.name,
        username: user.username,
        avatar_url: user.avatar_url,
        github_url: user.github_url,
        portfolio_url: user.portfolio_url,
        bio: user.bio,
        created_at: user.created_at,
      },
      stats: {
        approved_count: Number(statsRow?.approved_count || 0),
        total_copies: Number(statsRow?.total_copies || 0),
        total_downloads: Number(statsRow?.total_downloads || 0),
      },
      illustrations: serialized,
      meta: {
        total,
        page: safePage,
        limit: safeLimit,
        totalPages: Math.max(1, Math.ceil(total / safeLimit)),
      },
    };
  }

  async getMySubmissions(userId: string) {
    const items = await this.illustrationRepo.find({
      where: { author_id: userId },
      relations: { category: true, author: true },
      order: { created_at: 'DESC' },
    });

    return this.illustrationsService.hydrateRelations(items, userId);
  }

  async getMyLikes(userId: string, page = 1, limit = 24) {
    const safePage = Math.max(1, page);
    const safeLimit = Math.min(Math.max(1, limit), 48);

    const [likes, total] = await this.likeRepo
      .createQueryBuilder('l')
      .innerJoinAndSelect('l.illustration', 'i')
      .innerJoinAndSelect('i.category', 'c')
      .innerJoinAndSelect('i.author', 'u')
      .where('l.user_id = :userId', { userId })
      .andWhere('i.status = :status', { status: IllustrationStatus.APPROVED })
      .orderBy('l.created_at', 'DESC')
      .skip((safePage - 1) * safeLimit)
      .take(safeLimit)
      .getManyAndCount();

    const illustrations = likes.map((l) => l.illustration);
    const serialized = await this.illustrationsService.hydrateRelations(
      illustrations,
      userId,
    );

    return {
      items: serialized,
      meta: {
        total,
        page: safePage,
        limit: safeLimit,
        totalPages: Math.max(1, Math.ceil(total / safeLimit)),
      },
    };
  }

  async updateProfile(userId: string, dto: UpdateProfileDto) {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found.');
    }

    if (dto.name !== undefined) user.name = dto.name.trim();
    if (dto.bio !== undefined) user.bio = dto.bio.trim() || null;
    if (dto.portfolio_url !== undefined)
      user.portfolio_url = dto.portfolio_url.trim() || null;
    if (dto.github_url !== undefined)
      user.github_url = dto.github_url.trim() || null;

    const saved = await this.userRepo.save(user);
    return {
      id: saved.id,
      name: saved.name,
      username: saved.username,
      email: saved.email,
      avatar_url: saved.avatar_url,
      github_url: saved.github_url,
      portfolio_url: saved.portfolio_url,
      bio: saved.bio,
      role: saved.role,
    };
  }
}
