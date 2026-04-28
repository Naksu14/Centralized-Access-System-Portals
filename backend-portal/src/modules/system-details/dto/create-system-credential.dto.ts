export class CreateSystemCredentialDto {
  label: string;
  visibleToRole?: string;
  username: string;
  password: string;
  note?: string;
  sortOrder?: number;
}