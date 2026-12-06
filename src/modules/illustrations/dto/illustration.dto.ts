import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsEnum,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { IllustrationStyle } from '../../../entities';

export class QueryIllustrationsDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(100)
  q?: string;

  @ApiPropertyOptional({ description: 'Category slug or numeric ID' })
  @IsOptional()
  @IsString()
  category?: string;

  @ApiPropertyOptional({ enum: IllustrationStyle })
  @IsOptional()
  @IsEnum(IllustrationStyle)
  style?: IllustrationStyle;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  tag?: string;

  @ApiPropertyOptional({ enum: ['popular', 'newest', 'most_copied', 'most_liked'] })
  @IsOptional()
  @IsIn(['popular', 'newest', 'most_copied', 'most_liked'])
  sort?: 'popular' | 'newest' | 'most_copied' | 'most_liked';

  @ApiPropertyOptional({ default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({ default: 24 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(48)
  limit?: number = 24;
}

export class CreateIllustrationDto {
  @ApiProperty({ example: 'Empty Cart Rocket' })
  @IsString()
  @MaxLength(140)
  title: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;

  @ApiPropertyOptional({ description: 'Raw SVG markup (required unless file uploaded)' })
  @IsOptional()
  @IsString()
  svg?: string;

  @ApiPropertyOptional({ example: '#6D28F5' })
  @IsOptional()
  @IsString()
  @Matches(/^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/, {
    message: 'dynamic_color_hex must be a valid hex color (e.g. #6D28F5).',
  })
  dynamic_color_hex?: string;

  @ApiProperty({ example: 1 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  category_id: number;

  @ApiProperty({ enum: IllustrationStyle })
  @IsEnum(IllustrationStyle)
  style: IllustrationStyle;

  @ApiPropertyOptional({ type: [String], example: ['saas', 'empty-state'] })
  @IsOptional()
  @Transform(({ value }) => {
    if (Array.isArray(value)) return value;
    if (typeof value === 'string') {
      try {
        const parsed: unknown = JSON.parse(value);
        if (Array.isArray(parsed)) return parsed;
      } catch {
        return value
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
      }
    }
    return [];
  })
  @IsArray()
  @IsString({ each: true })
  @ArrayMaxSize(8)
  tags?: string[];
}

export class PreviewSvgDto {
  @ApiProperty()
  @IsString()
  svg: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  dynamic_color_hex?: string;
}

export class MetricDto {
  @ApiProperty({ enum: ['copy', 'download'] })
  @IsIn(['copy', 'download'])
  type: 'copy' | 'download';
}
