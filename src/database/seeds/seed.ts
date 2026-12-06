import * as bcrypt from 'bcryptjs';
import dataSource from '../data-source';
import {
  AuthProvider,
  Category,
  Illustration,
  IllustrationStatus,
  IllustrationTag,
  Tag,
  User,
  UserRole,
} from '../../entities';
import { SvgProcessorService } from '../../modules/svg-processor/svg-processor.service';
import { TagsService } from '../../modules/tags/tags.service';
import { SEED_CATEGORIES, SEED_ILLUSTRATIONS } from './illustrations.data';

async function runSeed() {
  await dataSource.initialize();
  console.log('Connected to Neon PostgreSQL (draw_db). Seeding Apearix Draw...');

  const userRepo = dataSource.getRepository(User);
  const categoryRepo = dataSource.getRepository(Category);
  const illustrationRepo = dataSource.getRepository(Illustration);
  const tagRepo = dataSource.getRepository(Tag);
  const illustrationTagRepo = dataSource.getRepository(IllustrationTag);

  const svgProcessor = new SvgProcessorService();
  const tagsService = new TagsService(tagRepo);

  // 1. Seed Users (Admin + Curated Community Creators)
  const adminPasswordHash = await bcrypt.hash('Admin@12345', 10);
  let adminUser = await userRepo.findOne({
    where: { email: 'admin@apearix.com' },
  });
  if (!adminUser) {
    adminUser = await userRepo.save(
      userRepo.create({
        name: 'Apearix Admin',
        username: 'apearix',
        email: 'admin@apearix.com',
        avatar_url: 'https://avatars.githubusercontent.com/u/9919?v=4',
        github_url: 'https://github.com/apearix',
        portfolio_url: 'https://draw.apearix.com',
        bio: 'Core maintainer of Apearix Draw open-source illustration library.',
        provider: AuthProvider.LOCAL,
        password_hash: adminPasswordHash,
        role: UserRole.ADMIN,
      }),
    );
  }

  let studioUser = await userRepo.findOne({
    where: { username: 'apearix_studio' },
  });
  if (!studioUser) {
    studioUser = await userRepo.save(
      userRepo.create({
        name: 'Apearix Design Studio',
        username: 'apearix_studio',
        email: 'studio@apearix.com',
        avatar_url: 'https://avatars.githubusercontent.com/u/583231?v=4',
        github_url: 'https://github.com/apearix',
        portfolio_url: 'https://www.apearix.com',
        bio: 'Crafted open-source vector illustrations for developers & SaaS teams.',
        provider: AuthProvider.GITHUB,
        provider_id: 'apearix-studio-seed',
        role: UserRole.MODERATOR,
      }),
    );
  }

  // 2. Seed Categories
  const categoryBySlug = new Map<string, Category>();
  for (const def of SEED_CATEGORIES) {
    let cat = await categoryRepo.findOne({ where: { slug: def.slug } });
    if (!cat) {
      cat = await categoryRepo.save(
        categoryRepo.create({
          name: def.name,
          slug: def.slug,
          icon_name: def.icon_name,
          sort_order: def.sort_order,
          is_active: true,
        }),
      );
    }
    categoryBySlug.set(cat.slug, cat);
  }

  // 3. Seed 40 Curated SVG Illustrations (processed through SvgProcessorService)
  let insertedCount = 0;
  for (let idx = 0; idx < SEED_ILLUSTRATIONS.length; idx++) {
    const def = SEED_ILLUSTRATIONS[idx];
    const existing = await illustrationRepo.findOne({
      where: { slug: def.slug },
      select: { id: true },
    });
    if (existing) continue;

    const category = categoryBySlug.get(def.categorySlug);
    if (!category) {
      throw new Error(`Missing seed category: ${def.categorySlug}`);
    }

    const processed = svgProcessor.process(def.svg, '#6D28F5');
    const author = idx % 2 === 0 ? studioUser : adminUser;

    const saved = await illustrationRepo.save(
      illustrationRepo.create({
        title: def.title,
        slug: def.slug,
        description: def.description,
        sanitized_svg: processed.sanitizedSvg,
        dynamic_color_hex: processed.dynamicColorHex,
        view_box: processed.viewBox,
        style: def.style,
        status: IllustrationStatus.APPROVED,
        copies_count: def.copiesCount,
        downloads_count: def.downloadsCount,
        likes_count: Math.floor(def.copiesCount / 4),
        category_id: category.id,
        author_id: author.id,
        moderated_by: adminUser.id,
        moderated_at: new Date(),
      }),
    );

    const tags = await tagsService.findOrCreateTags(def.tags);
    if (tags.length > 0) {
      await illustrationTagRepo.save(
        tags.map((t) =>
          illustrationTagRepo.create({
            illustration_id: saved.id,
            tag_id: t.id,
          }),
        ),
      );
    }
    insertedCount += 1;
  }

  console.log(
    `Seed completed: ${SEED_CATEGORIES.length} categories ready, ${insertedCount} new illustrations inserted (${SEED_ILLUSTRATIONS.length} total curated).`,
  );
  await dataSource.destroy();
}

runSeed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
