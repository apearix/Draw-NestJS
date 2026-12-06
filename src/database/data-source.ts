import * as fs from 'fs';
import * as path from 'path';
import { DataSource, DataSourceOptions } from 'typeorm';
import {
  Category,
  Illustration,
  IllustrationTag,
  Like,
  Tag,
  User,
} from '../entities';

function loadEnvFile(): void {
  const envPath = path.resolve(process.cwd(), '.env');
  if (!fs.existsSync(envPath)) return;

  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIdx = line.indexOf('=');
    if (eqIdx === -1) continue;
    const key = line.slice(0, eqIdx).trim();
    const val = line.slice(eqIdx + 1).trim();
    if (key && process.env[key] === undefined) {
      process.env[key] = val;
    }
  }
}

loadEnvFile();

const dbUrl = process.env.DATABASE_URL;
const dbHost = process.env.DB_HOST;
const isRemote =
  !!dbUrl || (!!dbHost && !['localhost', '127.0.0.1'].includes(dbHost));

export const dataSourceOptions: DataSourceOptions = dbUrl
  ? {
      type: 'postgres',
      url: dbUrl,
      entities: [User, Category, Illustration, Tag, IllustrationTag, Like],
      migrations: [path.join(__dirname, 'migrations/*{.ts,.js}')],
      synchronize: false,
      ssl: { rejectUnauthorized: false },
    }
  : {
      type: 'postgres',
      host: dbHost,
      port: Number(process.env.DB_PORT || 5432),
      username: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      entities: [User, Category, Illustration, Tag, IllustrationTag, Like],
      migrations: [path.join(__dirname, 'migrations/*{.ts,.js}')],
      synchronize: false,
      ssl: isRemote ? { rejectUnauthorized: false } : false,
    };

export default new DataSource(dataSourceOptions);
