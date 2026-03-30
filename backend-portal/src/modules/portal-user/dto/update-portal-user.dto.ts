import { PartialType } from '@nestjs/mapped-types';
import { CreatePortalUserDto } from './create-portal-user.dto';

export class UpdatePortalUserDto extends PartialType(CreatePortalUserDto) {}
