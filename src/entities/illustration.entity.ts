import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Category } from './category.entity';
import { User } from './user.entity';
import { IllustrationTag } from './illustration-tag.entity';
import { Like } from './like.entity';

export enum IllustrationStyle {
  FLAT = 'flat',
  OUTLINE = 'outline',
  DUOTONE = 'duotone',
  ISOMETRIC = 'isometric',
}

export enum IllustrationStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
}

/**
 * Sanitized and SVGO-optimized SVG illustration record with live dynamic color metadata.
 */
@Entity('illustrations')
@Check('chk_illustrations_hex', `"dynamic_color_hex" ~ '^#[0-9A-F]{6}$'`)
@Check('chk_illustrations_copies', `"copies_count" >= 0`)
@Check('chk_illustrations_downloads', `"downloads_count" >= 0`)
@Check('chk_illustrations_likes', `"likes_count" >= 0`)
@Index('idx_illustrations_feed', ['status', 'category_id', 'style', 'created_at'])
@Index('idx_illustrations_popular', ['status', 'copies_count', 'created_at'])
@Index('idx_illustrations_author', ['author_id', 'status', 'created_at'])
export class Illustration {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 140 })
  title: string;

  @Index('idx_illustrations_slug', { unique: true })
  @Column({ type: 'varchar', length: 160, unique: true })
  slug: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ type: 'text' })
  sanitized_svg: string;

  @Column({ type: 'varchar', length: 7 })
  dynamic_color_hex: string;

  @Column({ type: 'varchar', length: 64 })
  view_box: string;

  @Column({
    type: 'enum',
    enum: IllustrationStyle,
    enumName: 'illustration_style_enum',
  })
  style: IllustrationStyle;

  @Column({
    type: 'enum',
    enum: IllustrationStatus,
    enumName: 'illustration_status_enum',
    default: IllustrationStatus.PENDING,
  })
  status: IllustrationStatus;

  @Column({ type: 'text', nullable: true })
  rejection_reason: string | null;

  @Column({ type: 'int', default: 0 })
  copies_count: number;

  @Column({ type: 'int', default: 0 })
  downloads_count: number;

  @Column({ type: 'int', default: 0 })
  likes_count: number;

  @Column({ type: 'int', name: 'category_id' })
  category_id: number;

  @ManyToOne(() => Category, (category) => category.illustrations, {
    onDelete: 'RESTRICT',
    nullable: false,
  })
  @JoinColumn({ name: 'category_id' })
  category: Category;

  @Column({ type: 'uuid', name: 'author_id' })
  author_id: string;

  @ManyToOne(() => User, (user) => user.illustrations, {
    onDelete: 'CASCADE',
    nullable: false,
  })
  @JoinColumn({ name: 'author_id' })
  author: User;

  @Column({ type: 'uuid', name: 'moderated_by', nullable: true })
  moderated_by: string | null;

  @ManyToOne(() => User, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'moderated_by' })
  moderator: User | null;

  @Column({ type: 'timestamptz', nullable: true })
  moderated_at: Date | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  created_at: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updated_at: Date;

  @OneToMany(() => IllustrationTag, (it) => it.illustration)
  illustration_tags: IllustrationTag[];

  @OneToMany(() => Like, (like) => like.illustration)
  likes: Like[];
}
