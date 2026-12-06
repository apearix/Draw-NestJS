import { Column, Entity, Index, OneToMany } from 'typeorm';
import { BaseEntity } from './base.entity';
import { Illustration } from './illustration.entity';
import { Like } from './like.entity';

export enum UserRole {
  USER = 'user',
  MODERATOR = 'moderator',
  ADMIN = 'admin',
}

export enum AuthProvider {
  GITHUB = 'github',
  GOOGLE = 'google',
  LOCAL = 'local',
}

/**
 * Creators, moderators, and administrators of Apearix Draw.
 */
@Entity('users')
@Index('idx_users_provider_id', ['provider', 'provider_id'], {
  unique: true,
  where: '"provider_id" IS NOT NULL',
})
export class User extends BaseEntity {
  @Column({ type: 'varchar', length: 120 })
  name: string;

  @Index('idx_users_username', { unique: true })
  @Column({ type: 'varchar', length: 60, unique: true })
  username: string;

  @Index('idx_users_email', { unique: true })
  @Column({ type: 'varchar', length: 255, unique: true })
  email: string;

  @Column({ type: 'text', nullable: true })
  avatar_url: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  github_url: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  portfolio_url: string | null;

  @Column({ type: 'varchar', length: 280, nullable: true })
  bio: string | null;

  @Column({
    type: 'enum',
    enum: AuthProvider,
    enumName: 'auth_provider_enum',
    default: AuthProvider.GITHUB,
  })
  provider: AuthProvider;

  @Column({ type: 'varchar', length: 120, nullable: true })
  provider_id: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true, select: false })
  password_hash: string | null;

  @Column({
    type: 'enum',
    enum: UserRole,
    enumName: 'user_role_enum',
    default: UserRole.USER,
  })
  role: UserRole;

  @OneToMany(() => Illustration, (illustration) => illustration.author)
  illustrations: Illustration[];

  @OneToMany(() => Like, (like) => like.user)
  likes: Like[];
}
