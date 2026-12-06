import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialDrawSchema1765000000000 implements MigrationInterface {
  name = 'InitialDrawSchema1765000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "pgcrypto";`);
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "pg_trgm";`);

    // Drop legacy starter-template tables if present (verified empty prior to migration)
    await queryRunner.query(`
      DROP TABLE IF EXISTS
        "job_applications",
        "jobs",
        "blogs",
        "faqs",
        "legal_pages",
        "notifications",
        "products",
        "services",
        "categories",
        "category_types",
        "users",
        "roles"
      CASCADE;
    `);

    await queryRunner.query(`DROP TYPE IF EXISTS "public"."user_status_enum" CASCADE;`);
    await queryRunner.query(`DROP TYPE IF EXISTS "public"."auth_provider_enum" CASCADE;`);
    await queryRunner.query(`DROP TYPE IF EXISTS "public"."user_role_enum" CASCADE;`);
    await queryRunner.query(`DROP TYPE IF EXISTS "public"."illustration_style_enum" CASCADE;`);
    await queryRunner.query(`DROP TYPE IF EXISTS "public"."illustration_status_enum" CASCADE;`);

    await queryRunner.query(
      `CREATE TYPE "public"."auth_provider_enum" AS ENUM('github', 'google', 'local');`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."user_role_enum" AS ENUM('user', 'moderator', 'admin');`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."illustration_style_enum" AS ENUM('flat', 'outline', 'duotone', 'isometric');`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."illustration_status_enum" AS ENUM('pending', 'approved', 'rejected');`,
    );

    await queryRunner.query(`
      CREATE TABLE "users" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "name" character varying(120) NOT NULL,
        "username" character varying(60) NOT NULL,
        "email" character varying(255) NOT NULL,
        "avatar_url" text,
        "github_url" character varying(255),
        "portfolio_url" character varying(255),
        "bio" character varying(280),
        "provider" "public"."auth_provider_enum" NOT NULL DEFAULT 'github',
        "provider_id" character varying(120),
        "password_hash" character varying(255),
        "role" "public"."user_role_enum" NOT NULL DEFAULT 'user',
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "deleted_at" TIMESTAMPTZ,
        CONSTRAINT "pk_users" PRIMARY KEY ("id"),
        CONSTRAINT "uq_users_username" UNIQUE ("username"),
        CONSTRAINT "uq_users_email" UNIQUE ("email")
      );
    `);

    await queryRunner.query(`
      CREATE UNIQUE INDEX "idx_users_provider_id"
      ON "users" ("provider", "provider_id")
      WHERE "provider_id" IS NOT NULL;
    `);

    await queryRunner.query(`
      CREATE TABLE "categories" (
        "id" SERIAL NOT NULL,
        "name" character varying(80) NOT NULL,
        "slug" character varying(90) NOT NULL,
        "icon_name" character varying(60) NOT NULL DEFAULT 'sparkles',
        "sort_order" integer NOT NULL DEFAULT 0,
        "is_active" boolean NOT NULL DEFAULT true,
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        CONSTRAINT "pk_categories" PRIMARY KEY ("id"),
        CONSTRAINT "uq_categories_slug" UNIQUE ("slug")
      );
    `);

    await queryRunner.query(`
      CREATE INDEX "idx_categories_sort_order" ON "categories" ("sort_order");
    `);

    await queryRunner.query(`
      CREATE TABLE "illustrations" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "title" character varying(140) NOT NULL,
        "slug" character varying(160) NOT NULL,
        "description" text,
        "sanitized_svg" text NOT NULL,
        "dynamic_color_hex" character varying(7) NOT NULL,
        "view_box" character varying(64) NOT NULL,
        "style" "public"."illustration_style_enum" NOT NULL,
        "status" "public"."illustration_status_enum" NOT NULL DEFAULT 'pending',
        "rejection_reason" text,
        "copies_count" integer NOT NULL DEFAULT 0,
        "downloads_count" integer NOT NULL DEFAULT 0,
        "likes_count" integer NOT NULL DEFAULT 0,
        "category_id" integer NOT NULL,
        "author_id" uuid NOT NULL,
        "moderated_by" uuid,
        "moderated_at" TIMESTAMPTZ,
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        CONSTRAINT "pk_illustrations" PRIMARY KEY ("id"),
        CONSTRAINT "uq_illustrations_slug" UNIQUE ("slug"),
        CONSTRAINT "chk_illustrations_hex" CHECK ("dynamic_color_hex" ~ '^#[0-9A-F]{6}$'),
        CONSTRAINT "chk_illustrations_copies" CHECK ("copies_count" >= 0),
        CONSTRAINT "chk_illustrations_downloads" CHECK ("downloads_count" >= 0),
        CONSTRAINT "chk_illustrations_likes" CHECK ("likes_count" >= 0),
        CONSTRAINT "fk_illustrations_category" FOREIGN KEY ("category_id") REFERENCES "categories"("id") ON DELETE RESTRICT,
        CONSTRAINT "fk_illustrations_author" FOREIGN KEY ("author_id") REFERENCES "users"("id") ON DELETE CASCADE,
        CONSTRAINT "fk_illustrations_moderator" FOREIGN KEY ("moderated_by") REFERENCES "users"("id") ON DELETE SET NULL
      );
    `);

    await queryRunner.query(`
      CREATE INDEX "idx_illustrations_feed"
      ON "illustrations" ("status", "category_id", "style", "created_at" DESC);
    `);
    await queryRunner.query(`
      CREATE INDEX "idx_illustrations_popular"
      ON "illustrations" ("status", "copies_count" DESC, "created_at" DESC);
    `);
    await queryRunner.query(`
      CREATE INDEX "idx_illustrations_author"
      ON "illustrations" ("author_id", "status", "created_at" DESC);
    `);
    await queryRunner.query(`
      CREATE INDEX "idx_illustrations_title_trgm"
      ON "illustrations" USING GIN ("title" gin_trgm_ops);
    `);

    await queryRunner.query(`
      CREATE TABLE "tags" (
        "id" SERIAL NOT NULL,
        "name" character varying(50) NOT NULL,
        "slug" character varying(60) NOT NULL,
        CONSTRAINT "pk_tags" PRIMARY KEY ("id"),
        CONSTRAINT "uq_tags_name" UNIQUE ("name"),
        CONSTRAINT "uq_tags_slug" UNIQUE ("slug")
      );
    `);
    await queryRunner.query(`
      CREATE INDEX "idx_tags_name_trgm"
      ON "tags" USING GIN ("name" gin_trgm_ops);
    `);

    await queryRunner.query(`
      CREATE TABLE "illustration_tags" (
        "illustration_id" uuid NOT NULL,
        "tag_id" integer NOT NULL,
        CONSTRAINT "pk_illustration_tags" PRIMARY KEY ("illustration_id", "tag_id"),
        CONSTRAINT "fk_illustration_tags_illustration" FOREIGN KEY ("illustration_id") REFERENCES "illustrations"("id") ON DELETE CASCADE,
        CONSTRAINT "fk_illustration_tags_tag" FOREIGN KEY ("tag_id") REFERENCES "tags"("id") ON DELETE CASCADE
      );
    `);
    await queryRunner.query(`
      CREATE INDEX "idx_illustration_tags_tag"
      ON "illustration_tags" ("tag_id", "illustration_id");
    `);

    await queryRunner.query(`
      CREATE TABLE "likes" (
        "user_id" uuid NOT NULL,
        "illustration_id" uuid NOT NULL,
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        CONSTRAINT "pk_likes" PRIMARY KEY ("user_id", "illustration_id"),
        CONSTRAINT "fk_likes_user" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE,
        CONSTRAINT "fk_likes_illustration" FOREIGN KEY ("illustration_id") REFERENCES "illustrations"("id") ON DELETE CASCADE
      );
    `);
    await queryRunner.query(`
      CREATE INDEX "idx_likes_user"
      ON "likes" ("user_id", "created_at" DESC);
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS "likes" CASCADE;`);
    await queryRunner.query(`DROP TABLE IF EXISTS "illustration_tags" CASCADE;`);
    await queryRunner.query(`DROP TABLE IF EXISTS "tags" CASCADE;`);
    await queryRunner.query(`DROP TABLE IF EXISTS "illustrations" CASCADE;`);
    await queryRunner.query(`DROP TABLE IF EXISTS "categories" CASCADE;`);
    await queryRunner.query(`DROP TABLE IF EXISTS "users" CASCADE;`);

    await queryRunner.query(`DROP TYPE IF EXISTS "public"."illustration_status_enum";`);
    await queryRunner.query(`DROP TYPE IF EXISTS "public"."illustration_style_enum";`);
    await queryRunner.query(`DROP TYPE IF EXISTS "public"."user_role_enum";`);
    await queryRunner.query(`DROP TYPE IF EXISTS "public"."auth_provider_enum";`);
  }
}
