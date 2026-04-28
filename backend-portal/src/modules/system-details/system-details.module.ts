import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SystemDetailsService } from './system-details.service';
import { SystemDetailsController } from './system-details.controller';
import { SystemDetail } from './entities/system-detail.entity';
import { SystemCredential } from './entities/system-credential.entity';
import { AuthModule } from '../auth/auth.module';
import { RolesGuard } from '../auth/roles.guard';

@Module({
  imports: [TypeOrmModule.forFeature([SystemDetail, SystemCredential]), AuthModule],
  controllers: [SystemDetailsController],
  providers: [SystemDetailsService, RolesGuard],
  exports: [SystemDetailsService],
})
export class SystemDetailsModule {}
