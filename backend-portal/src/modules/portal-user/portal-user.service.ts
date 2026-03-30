import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { PortalUser } from './entities/portal-user.entity';
import { CreatePortalUserDto } from './dto/create-portal-user.dto';
import { UpdatePortalUserDto } from './dto/update-portal-user.dto';

@Injectable()
export class PortalUserService {
  constructor(
    @InjectRepository(PortalUser)
    private readonly portalUserRepository: Repository<PortalUser>,
  ) {}

  private async hashPassword(password: string): Promise<string> {
    const saltRounds = 10;
    return await bcrypt.hash(password, saltRounds);
  }

  async comparePassword(password: string, hash: string): Promise<boolean> {
    return await bcrypt.compare(password, hash);
  }

  async create(createPortalUserDto: CreatePortalUserDto): Promise<PortalUser> {
    try {
      const hashedPassword = await this.hashPassword(createPortalUserDto.password);
      const portalUser = this.portalUserRepository.create({
        ...createPortalUserDto,
        password: hashedPassword,
      });
      return await this.portalUserRepository.save(portalUser);
    } catch (error) {
      throw new BadRequestException('Failed to create portal user');
    }
  }

  async findAll(): Promise<PortalUser[]> {
    return await this.portalUserRepository.find();
  }

  async findOne(id: number): Promise<PortalUser> {
    const portalUser = await this.portalUserRepository.findOne({
      where: { user_id: id },
    });
    if (!portalUser) {
      throw new NotFoundException(`Portal user with ID #${id} not found`);
    }
    return portalUser;
  }

  async update(
    id: number,
    updatePortalUserDto: UpdatePortalUserDto,
  ): Promise<PortalUser> {
    const portalUser = await this.findOne(id);
    if (updatePortalUserDto.password) {
      updatePortalUserDto.password = await this.hashPassword(updatePortalUserDto.password);
    }
    Object.assign(portalUser, updatePortalUserDto);
    return await this.portalUserRepository.save(portalUser);
  }

  async remove(id: number): Promise<{ message: string }> {
    const portalUser = await this.findOne(id);
    await this.portalUserRepository.remove(portalUser);
    return { message: `Portal user with ID #${id} has been removed` };
  }
}
