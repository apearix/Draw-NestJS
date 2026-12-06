import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Illustration } from '../../entities';
import { IllustrationsModule } from '../illustrations/illustrations.module';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';

@Module({
  imports: [TypeOrmModule.forFeature([Illustration]), IllustrationsModule],
  controllers: [AdminController],
  providers: [AdminService],
})
export class AdminModule {}
