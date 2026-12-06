import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { Request } from 'express';
import {
  type AuthenticatedUser,
  CurrentUser,
} from '../../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { OptionalJwtGuard } from '../../common/guards/optional-jwt.guard';
import { SvgProcessorService } from '../svg-processor/svg-processor.service';
import {
  CreateIllustrationDto,
  MetricDto,
  PreviewSvgDto,
  QueryIllustrationsDto,
} from './dto/illustration.dto';
import { IllustrationsService } from './illustrations.service';

@ApiTags('Illustrations')
@Controller('api/illustrations')
export class IllustrationsController {
  constructor(
    private readonly illustrationsService: IllustrationsService,
    private readonly svgProcessor: SvgProcessorService,
  ) {}

  @ApiOperation({ summary: 'Public gallery feed with search, filters, and pagination' })
  @UseGuards(OptionalJwtGuard)
  @Get()
  findAll(
    @Query() query: QueryIllustrationsDto,
    @CurrentUser() user?: AuthenticatedUser,
  ) {
    return this.illustrationsService.findPublicFeed(query, user?.id);
  }

  @ApiOperation({ summary: 'Single approved illustration detail + creator + similar SVGs' })
  @UseGuards(OptionalJwtGuard)
  @Get(':slug')
  findOne(
    @Param('slug') slug: string,
    @CurrentUser() user?: AuthenticatedUser,
  ) {
    return this.illustrationsService.findBySlug(slug, user?.id);
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: 'Sanitize and preview an SVG before submission' })
  @UseGuards(JwtAuthGuard)
  @Throttle({ default: { limit: 60, ttl: 60_000 } })
  @Post('preview')
  previewSvg(@Body() dto: PreviewSvgDto) {
    return this.svgProcessor.process(dto.svg, dto.dynamic_color_hex);
  }

  @ApiBearerAuth()
  @ApiConsumes('application/json', 'multipart/form-data')
  @ApiOperation({ summary: 'Upload a new SVG illustration (enters pending moderation)' })
  @UseGuards(JwtAuthGuard)
  @Throttle({ default: { limit: 15, ttl: 3_600_000 } })
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: 307_200 },
      fileFilter: (_req, file, cb) => {
        const isSvg =
          file.mimetype === 'image/svg+xml' ||
          file.originalname.toLowerCase().endsWith('.svg');
        if (!isSvg) {
          cb(new BadRequestException('Only .svg files are allowed.'), false);
          return;
        }
        cb(null, true);
      },
    }),
  )
  @Post()
  create(
    @Body() dto: CreateIllustrationDto,
    @CurrentUser() user: AuthenticatedUser,
    @UploadedFile()
    file?: { buffer: Buffer; originalname: string; mimetype: string; size: number },
  ) {
    return this.illustrationsService.create(dto, user.id, file?.buffer);
  }

  @ApiOperation({ summary: 'Increment copy or download metric (rate-limited)' })
  @Throttle({ default: { limit: 30, ttl: 60_000 } })
  @Patch(':id/metric')
  recordMetric(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: MetricDto,
    @Req() req: Request,
  ) {
    const forwarded = req.headers['x-forwarded-for'];
    const clientIp = Array.isArray(forwarded)
      ? forwarded[0]
      : forwarded?.split(',')[0]?.trim() || req.ip || 'unknown';
    return this.illustrationsService.recordMetric(id, dto.type, clientIp);
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: 'Toggle bookmark / like on an approved illustration' })
  @UseGuards(JwtAuthGuard)
  @Post(':id/like')
  toggleLike(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.illustrationsService.toggleLike(id, user.id);
  }
}
