export class CreatePortalUserDto {
  username: string;
  password: string;
  role?: 'admin' | 'user';
}
