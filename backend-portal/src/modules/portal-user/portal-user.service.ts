import { Injectable, NotFoundException, BadRequestException, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { PortalUser } from './entities/portal-user.entity';
import { CreatePortalUserDto } from './dto/create-portal-user.dto';
import { UpdatePortalUserDto } from './dto/update-portal-user.dto';

@Injectable()
export class PortalUserService implements OnModuleInit {
  constructor(
    @InjectRepository(PortalUser)
    private readonly portalUserRepository: Repository<PortalUser>,
  ) {}

  async onModuleInit() {
    const count = await this.portalUserRepository.count();
    if (count > 0) {
      return;
    }

    const username = process.env.DEFAULT_ADMIN_USERNAME || 'admin';
    const password = process.env.DEFAULT_ADMIN_PASSWORD || 'Admin@12345';
    const hashedPassword = await this.hashPassword(password);

    await this.portalUserRepository.save(
      this.portalUserRepository.create({
        username,
        password: hashedPassword,
        role: 'admin',
      }),
    );
  }

  private async hashPassword(password: string): Promise<string> {
    const saltRounds = 10;
    return await bcrypt.hash(password, saltRounds);
  }

  async comparePassword(password: string, hash: string): Promise<boolean> {
    return await bcrypt.compare(password, hash);
  }

  private sanitizeUser(portalUser: PortalUser): Omit<PortalUser, 'password'> {
    const { password, ...safeUser } = portalUser;
    return safeUser;
  }

  async create(createPortalUserDto: CreatePortalUserDto): Promise<Omit<PortalUser, 'password'>> {
    try {
      const hashedPassword = await this.hashPassword(createPortalUserDto.password);
      const portalUser = this.portalUserRepository.create({
        ...createPortalUserDto,
        password: hashedPassword,
      });
      const savedUser = await this.portalUserRepository.save(portalUser);
      return this.sanitizeUser(savedUser);
    } catch (error) {
      throw new BadRequestException('Failed to create portal user');
    }
  }

  async findAll(): Promise<Omit<PortalUser, 'password'>[]> {
    const users = await this.portalUserRepository.find();
    return users.map((user) => this.sanitizeUser(user));
  }

  async findOne(id: number): Promise<Omit<PortalUser, 'password'>> {
    const portalUser = await this.portalUserRepository.findOne({
      where: { user_id: id },
    });
    if (!portalUser) {
      throw new NotFoundException(`Portal user with ID #${id} not found`);
    }
    return this.sanitizeUser(portalUser);
  }

  async findByUsername(username: string): Promise<PortalUser | null> {
    return await this.portalUserRepository
      .createQueryBuilder('portalUser')
      .addSelect('portalUser.password')
      .where('portalUser.username = :username', { username })
      .getOne();
  }

  async update(
    id: number,
    updatePortalUserDto: UpdatePortalUserDto,
  ): Promise<Omit<PortalUser, 'password'>> {
    const portalUser = await this.findOne(id);
    if (updatePortalUserDto.password) {
      updatePortalUserDto.password = await this.hashPassword(updatePortalUserDto.password);
    }
    const currentUser = await this.portalUserRepository.findOne({ where: { user_id: id } });
    if (!currentUser) {
      throw new NotFoundException(`Portal user with ID #${id} not found`);
    }
    Object.assign(currentUser, updatePortalUserDto);
    const savedUser = await this.portalUserRepository.save(currentUser);
    return this.sanitizeUser(savedUser);
  }

  async remove(id: number): Promise<{ message: string }> {
    const portalUser = await this.portalUserRepository.findOne({ where: { user_id: id } });
    if (!portalUser) {
      throw new NotFoundException(`Portal user with ID #${id} not found`);
    }
    await this.portalUserRepository.remove(portalUser);
    return { message: `Portal user with ID #${id} has been removed` };
  }
}
