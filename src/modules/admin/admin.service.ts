import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Illustration, IllustrationStatus } from '../../entities';
import { IllustrationsService } from '../illustrations/illustrations.service';
import {
  AdminQueueQueryDto,
  UpdateIllustrationStatusDto,
} from './dto/admin.dto';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(Illustration)
    private readonly illustrationRepo: Repository<Illustration>,
    private readonly illustrationsService: IllustrationsService,
  ) {}

  async getModerationQueue(query: AdminQueueQueryDto) {
    const page = query.page || 1;
    const limit = query.limit || 20;
    const statusFilter = query.status || 'pending';

    const qb = this.illustrationRepo
      .createQueryBuilder('i')
      .innerJoinAndSelect('i.category', 'c')
      .innerJoinAndSelect('i.author', 'u');

    if (statusFilter !== 'all') {
      qb.where('i.status = :status', { status: statusFilter });
    }

    if (query.q && query.q.trim()) {
      qb.andWhere(
        '(i.title ILIKE :search OR u.username ILIKE :search)',
        { search: `%${query.q.trim()}%` },
      );
    }

    qb.orderBy('i.created_at', statusFilter === 'pending' ? 'ASC' : 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    const [items, total] = await qb.getManyAndCount();
    const serialized = await this.illustrationsService.hydrateRelations(items);

    const rawCounts = await this.illustrationRepo
      .createQueryBuilder('i')
      .select('i.status', 'status')
      .addSelect('COUNT(*)::int', 'count')
      .groupBy('i.status')
      .getRawMany<{ status: IllustrationStatus; count: number }>();

    const counts = {
      pending: 0,
      approved: 0,
      rejected: 0,
    };
    for (const row of rawCounts) {
      counts[row.status] = Number(row.count);
    }

    return {
      items: serialized,
      counts,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    };
  }

  async updateStatus(
    id: string,
    dto: UpdateIllustrationStatusDto,
    moderatorId: string,
  ) {
    const illustration = await this.illustrationRepo.findOne({
      where: { id },
      relations: { category: true, author: true },
    });

    if (!illustration) {
      throw new NotFoundException('Illustration not found.');
    }

    if (
      dto.status === 'rejected' &&
      (!dto.rejection_reason || !dto.rejection_reason.trim())
    ) {
      throw new BadRequestException(
        'Please provide a brief rejection_reason when rejecting an illustration.',
      );
    }

    illustration.status =
      dto.status === 'approved'
        ? IllustrationStatus.APPROVED
        : IllustrationStatus.REJECTED;
    illustration.rejection_reason =
      dto.status === 'rejected' ? dto.rejection_reason!.trim() : null;
    illustration.moderated_by = moderatorId;
    illustration.moderated_at = new Date();

    await this.illustrationRepo.save(illustration);
    const [serialized] = await this.illustrationsService.hydrateRelations([
      illustration,
    ]);
    return serialized;
  }
}
