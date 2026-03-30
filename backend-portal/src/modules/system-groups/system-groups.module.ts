import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SystemGroupsService } from './system-groups.service';
import { SystemGroupsController } from './system-groups.controller';
import { SystemGroup } from './entities/system-group.entity';

@Module({
  imports: [TypeOrmModule.forFeature([SystemGroup])],
  controllers: [SystemGroupsController],
  providers: [SystemGroupsService],
  exports: [SystemGroupsService],
})
export class SystemGroupsModule {}
