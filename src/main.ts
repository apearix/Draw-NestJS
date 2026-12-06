import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import * as express from 'express';
import * as fs from 'fs';
import { join } from 'path';
import { AppModule } from './app.module';

function normalizeOrigin(raw: string): string {
  const trimmed = raw.trim().replace(/\/+$/, '');
  if (!trimmed) return '';
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed;
  }
  const protocol = trimmed.startsWith('localhost') ? 'http://' : 'https://';
  return `${protocol}${trimmed}`;
}

function buildAllowedOrigins(): Set<string> {
  const rawFrontend = process.env.FRONTEND_URL || 'http://localhost:3000';
  const origins = rawFrontend
    .split(',')
    .map(normalizeOrigin)
    .filter(Boolean);

  origins.push('http://localhost:3000', 'https://draw.apearix.com');
  return new Set(origins);
}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ limit: '2mb', extended: true }));

  const allowedOrigins = buildAllowedOrigins();

  app.enableCors({
    origin: (
      origin: string | undefined,
      callback: (err: Error | null, allow?: boolean) => void,
    ) => {
      // Allow server-to-server / curl requests without Origin header
      if (!origin || allowedOrigins.has(origin)) {
        callback(null, true);
        return;
      }
      callback(new Error(`CORS blocked origin: ${origin}`), false);
    },
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    credentials: true,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );

  const config = new DocumentBuilder()
    .setTitle('Apearix Draw API')
    .setDescription(
      'REST API for draw.apearix.com — Customizable Open-Source SVG Illustration Platform',
    )
    .setVersion('1.0')
    .addBearerAuth()
    .addTag('Auth', 'GitHub/Google OAuth2 and JWT session endpoints')
    .addTag('Illustrations', 'Public SVG feed, detail, upload, metrics, and bookmarks')
    .addTag('Categories', 'Illustration categories')
    .addTag('Tags', 'Searchable illustration tags')
    .addTag('Users', 'Creator public profiles, submissions, and saved likes')
    .addTag('Admin', 'Moderation review queue and category administration')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  try {
    fs.writeFileSync(
      join(process.cwd(), 'swagger.json'),
      JSON.stringify(document, null, 2),
    );
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.warn('Could not write swagger.json to disk:', msg);
  }

  const port = Number(process.env.PORT || 3001);
  await app.listen(port, '0.0.0.0');
  console.log(`Apearix Draw API running on port ${port}`);
}
void bootstrap();
