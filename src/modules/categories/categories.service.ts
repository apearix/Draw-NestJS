import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { generateSlug } from '../../common/utils/slug.util';
import { Category, Illustration, IllustrationStatus } from '../../entities';
import { CreateCategoryDto, UpdateCategoryDto } from './dto/category.dto';

export interface CategoryWithCount {
  id: number;
  name: string;
  slug: string;
  icon_name: string;
  sort_order: number;
  is_active: boolean;
  illustrations_count: number;
}

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private readonly categoryRepo: Repository<Category>,
    @InjectRepository(Illustration)
    private readonly illustrationRepo: Repository<Illustration>,
  ) {}

  async findAllPublic(): Promise<CategoryWithCount[]> {
    const categories = await this.categoryRepo.find({
      where: { is_active: true },
      order: { sort_order: 'ASC', name: 'ASC' },
    });

    const rawCounts = await this.illustrationRepo
      .createQueryBuilder('i')
      .select('i.category_id', 'category_id')
      .addSelect('COUNT(*)::int', 'count')
      .where('i.status = :status', { status: IllustrationStatus.APPROVED })
      .groupBy('i.category_id')
      .getRawMany<{ category_id: number; count: number }>();

    const countMap = new Map<number, number>(
      rawCounts.map((row) => [Number(row.category_id), Number(row.count)]),
    );

    return categories.map((cat) => ({
      id: cat.id,
      name: cat.name,
      slug: cat.slug,
      icon_name: cat.icon_name,
      sort_order: cat.sort_order,
      is_active: cat.is_active,
      illustrations_count: countMap.get(cat.id) ?? 0,
    }));
  }

  async findAllAdmin(): Promise<Category[]> {
    return this.categoryRepo.find({
      order: { sort_order: 'ASC', id: 'ASC' },
    });
  }

  async create(dto: CreateCategoryDto): Promise<Category> {
    const slug = generateSlug(dto.slug || dto.name);
    const existing = await this.categoryRepo.findOne({ where: { slug } });
    if (existing) {
      throw new ConflictException(`Category slug "${slug}" already exists.`);
    }

    const category = this.categoryRepo.create({
      name: dto.name.trim(),
      slug,
      icon_name: dto.icon_name?.trim() || 'sparkles',
      sort_order: dto.sort_order ?? 0,
      is_active: dto.is_active ?? true,
    });

    return this.categoryRepo.save(category);
  }

  async update(id: number, dto: UpdateCategoryDto): Promise<Category> {
    const category = await this.categoryRepo.findOne({ where: { id } });
    if (!category) {
      throw new NotFoundException('Category not found.');
    }

    if (dto.name !== undefined) {
      category.name = dto.name.trim();
    }
    if (dto.slug !== undefined) {
      const nextSlug = generateSlug(dto.slug);
      const duplicate = await this.categoryRepo.findOne({
        where: { slug: nextSlug },
      });
      if (duplicate && duplicate.id !== id) {
        throw new ConflictException(`Category slug "${nextSlug}" already exists.`);
      }
      category.slug = nextSlug;
    }
    if (dto.icon_name !== undefined) {
      category.icon_name = dto.icon_name.trim();
    }
    if (dto.sort_order !== undefined) {
      category.sort_order = dto.sort_order;
    }
    if (dto.is_active !== undefined) {
      category.is_active = dto.is_active;
    }

    return this.categoryRepo.save(category);
  }

  async remove(id: number): Promise<{ success: boolean }> {
    const category = await this.categoryRepo.findOne({ where: { id } });
    if (!category) {
      throw new NotFoundException('Category not found.');
    }

    const count = await this.illustrationRepo.count({
      where: { category_id: id },
    });
    if (count > 0) {
      throw new ConflictException(
        'Cannot delete a category that still contains illustrations.',
      );
    }

    await this.categoryRepo.delete({ id });
    return { success: true };
  }
}
