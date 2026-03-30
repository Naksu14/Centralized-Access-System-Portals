import { PartialType } from '@nestjs/mapped-types';
import { CreateSystemDetailDto } from './create-system-detail.dto';

export class UpdateSystemDetailDto extends PartialType(CreateSystemDetailDto) {}
