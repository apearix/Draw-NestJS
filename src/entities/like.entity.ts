import {
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
} from 'typeorm';
import { User } from './user.entity';
import { Illustration } from './illustration.entity';

/**
 * User bookmark / saved illustration join table with composite PK.
 */
@Entity('likes')
@Index('idx_likes_user', ['user_id', 'created_at'])
export class Like {
  @PrimaryColumn({ type: 'uuid', name: 'user_id' })
  user_id: string;

  @PrimaryColumn({ type: 'uuid', name: 'illustration_id' })
  illustration_id: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  created_at: Date;

  @ManyToOne(() => User, (user) => user.likes, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne(() => Illustration, (illustration) => illustration.likes, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'illustration_id' })
  illustration: Illustration;
}
