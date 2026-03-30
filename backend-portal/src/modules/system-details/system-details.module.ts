import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SystemDetailsService } from './system-details.service';
import { SystemDetailsController } from './system-details.controller';
import { SystemDetail } from './entities/system-detail.entity';

@Module({
  imports: [TypeOrmModule.forFeature([SystemDetail])],
  controllers: [SystemDetailsController],
  providers: [SystemDetailsService],
  exports: [SystemDetailsService],
})
export class SystemDetailsModule {}
