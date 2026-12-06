import { Controller, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { TagsService } from './tags.service';

@ApiTags('Tags')
@Controller('api/tags')
export class TagsController {
  constructor(private readonly tagsService: TagsService) {}

  @ApiOperation({ summary: 'List popular tags for approved illustrations' })
  @ApiQuery({ name: 'q', required: false })
  @ApiQuery({ name: 'limit', required: false })
  @Get()
  findPopular(@Query('q') q?: string, @Query('limit') limit?: string) {
    return this.tagsService.findPopular(q, limit ? Number(limit) : 30);
  }
}
