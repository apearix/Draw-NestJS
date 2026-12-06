import { Entity, Index, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';
import { Illustration } from './illustration.entity';
import { Tag } from './tag.entity';

/**
 * Many-to-many join entity between illustrations and tags with composite PK.
 */
@Entity('illustration_tags')
@Index('idx_illustration_tags_tag', ['tag_id', 'illustration_id'])
export class IllustrationTag {
  @PrimaryColumn({ type: 'uuid', name: 'illustration_id' })
  illustration_id: string;

  @PrimaryColumn({ type: 'int', name: 'tag_id' })
  tag_id: number;

  @ManyToOne(() => Illustration, (illustration) => illustration.illustration_tags, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'illustration_id' })
  illustration: Illustration;

  @ManyToOne(() => Tag, (tag) => tag.illustration_tags, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'tag_id' })
  tag: Tag;
}
