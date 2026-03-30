import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { LoginDto } from './dto/login.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(private jwtService: JwtService) {}

  async hashPassword(password: string): Promise<string> {
    const saltRounds = 10;
    return await bcrypt.hash(password, saltRounds);
  }

  async comparePassword(password: string, hash: string): Promise<boolean> {
    return await bcrypt.compare(password, hash);
  }

  async login(loginDto: LoginDto) {
    // In a real application, you would:
    // 1. Validate the user against your database
    // 2. Check password hash
    // 3. Then generate token

    // Mock user validation
    const user = {
      userId: 1,
      username: loginDto.username,
      role: 'admin',
    };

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
    // This should be implemented with database lookup
    // and password hash comparison
    if (username === 'admin') {
      const hashedPassword = await this.hashPassword(password);
      // In production, you would compare against stored hash
      const isPasswordValid = await this.comparePassword(password, hashedPassword);
      if (isPasswordValid) {
        return {
          userId: 1,
          username: 'admin',
          role: 'admin',
        };
      }
    }
    return null;
  }
}
