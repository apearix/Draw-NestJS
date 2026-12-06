import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Illustration } from './illustration.entity';

/**
 * Gallery categories for Apearix Draw (e.g. Tech, Finance, Empty States, SaaS).
 */
@Entity('categories')
export class Category {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 80 })
  name: string;

  @Index('idx_categories_slug', { unique: true })
  @Column({ type: 'varchar', length: 90, unique: true })
  slug: string;

  @Column({ type: 'varchar', length: 60, default: 'sparkles' })
  icon_name: string;

  @Index('idx_categories_sort_order')
  @Column({ type: 'int', default: 0 })
  sort_order: number;

  @Column({ type: 'boolean', default: true })
  is_active: boolean;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  created_at: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updated_at: Date;

  @OneToMany(() => Illustration, (illustration) => illustration.category)
  illustrations: Illustration[];
}
