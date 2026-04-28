import { PartialType } from '@nestjs/mapped-types';
import { CreateSystemCredentialDto } from './create-system-credential.dto';

export class UpdateSystemCredentialDto extends PartialType(CreateSystemCredentialDto) {}