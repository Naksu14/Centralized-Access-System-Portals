import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { LoginDto } from './dto/login.dto';
import * as bcrypt from 'bcrypt';
import { PortalUserService } from '../portal-user/portal-user.service';

@Injectable()
export class AuthService {
  constructor(
    private jwtService: JwtService,
    private readonly portalUserService: PortalUserService,
  ) {}

  async hashPassword(password: string): Promise<string> {
    const saltRounds = 10;
    return await bcrypt.hash(password, saltRounds);
  }

  async comparePassword(password: string, hash: string): Promise<boolean> {
    return await bcrypt.compare(password, hash);
  }

  async login(loginDto: LoginDto) {
    const user = await this.validateUser(loginDto.username, loginDto.password);
    if (!user) {
      throw new UnauthorizedException('Invalid username or password');
    }

    const payload = {
      sub: user.userId,
      username: user.username,
      role: user.role,
    };

    return {
      access_token: this.jwtService.sign(payload),
      user: user,
    };
  }

  async validateUser(username: string, password: string) {
    const portalUser = await this.portalUserService.findByUsername(username);
    if (!portalUser) {
      return null;
    }

    const isPasswordValid = await this.comparePassword(password, portalUser.password);
    if (!isPasswordValid) {
      return null;
    }

    return {
      userId: portalUser.user_id,
      username: portalUser.username,
      role: portalUser.role,
    };
  }
}
