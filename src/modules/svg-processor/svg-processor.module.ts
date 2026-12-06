import { Module } from '@nestjs/common';
import { SvgProcessorService } from './svg-processor.service';

@Module({
  providers: [SvgProcessorService],
  exports: [SvgProcessorService],
})
export class SvgProcessorModule {}
