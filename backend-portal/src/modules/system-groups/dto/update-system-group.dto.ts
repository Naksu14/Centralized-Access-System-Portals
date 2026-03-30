import { PartialType } from '@nestjs/mapped-types';
import { CreateSystemGroupDto } from './create-system-group.dto';

export class UpdateSystemGroupDto extends PartialType(CreateSystemGroupDto) {}
