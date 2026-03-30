import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { getTypeOrmConfig } from './config/typeorm.config';
import { AuthModule } from './modules/auth/auth.module';
import { PortalUserModule } from './modules/portal-user/portal-user.module';
import { SystemGroupsModule } from './modules/system-groups/system-groups.module';
import { SystemDetailsModule } from './modules/system-details/system-details.module';

@Module({
  imports: [ ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: getTypeOrmConfig,
      inject: [ConfigService],
    }),AuthModule, PortalUserModule, SystemGroupsModule, SystemDetailsModule],
})
export class AppModule {}
