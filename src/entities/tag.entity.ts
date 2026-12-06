import { Column, Entity, Index, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { IllustrationTag } from './illustration-tag.entity';

/**
 * Searchable illustration keyword tag.
 */
@Entity('tags')
export class Tag {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 50, unique: true })
  name: string;

  @Index('idx_tags_slug', { unique: true })
  @Column({ type: 'varchar', length: 60, unique: true })
  slug: string;

  @OneToMany(() => IllustrationTag, (it) => it.tag)
  illustration_tags: IllustrationTag[];
}
