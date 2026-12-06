import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Category, Illustration, IllustrationTag, Like } from '../../entities';
import { SvgProcessorModule } from '../svg-processor/svg-processor.module';
import { TagsModule } from '../tags/tags.module';
import { IllustrationsController } from './illustrations.controller';
import { IllustrationsService } from './illustrations.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Illustration, Category, IllustrationTag, Like]),
    SvgProcessorModule,
    TagsModule,
  ],
  controllers: [IllustrationsController],
  providers: [IllustrationsService],
  exports: [IllustrationsService],
})
export class IllustrationsModule {}
