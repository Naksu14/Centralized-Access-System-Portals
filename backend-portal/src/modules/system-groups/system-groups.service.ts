import type { Multer } from 'multer';
import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SystemGroup } from './entities/system-group.entity';
import { CreateSystemGroupDto } from './dto/create-system-group.dto';
import { UpdateSystemGroupDto } from './dto/update-system-group.dto';

@Injectable()
export class SystemGroupsService {
  constructor(
    @InjectRepository(SystemGroup)
    private readonly systemGroupRepository: Repository<SystemGroup>,
  ) {}

  async create(
    createSystemGroupDto: CreateSystemGroupDto,
    logoFile?: Multer.File,
    backgroundImageFile?: Multer.File,
  ): Promise<SystemGroup> {
    try {
      const systemGroup = this.systemGroupRepository.create({
        ...createSystemGroupDto,
        logo: logoFile ? logoFile.path : createSystemGroupDto.logo,
        backgroundImage: backgroundImageFile
          ? backgroundImageFile.path
          : createSystemGroupDto.backgroundImage,
      });
      return await this.systemGroupRepository.save(systemGroup);
    } catch (error) {
      throw new BadRequestException('Failed to create system group');
    }
  }

  async findAll(): Promise<SystemGroup[]> {
    return await this.systemGroupRepository.find();
  }

  async findOne(id: number): Promise<SystemGroup> {
    const systemGroup = await this.systemGroupRepository.findOne({
      where: { id },
    });
    if (!systemGroup) {
      throw new NotFoundException(`System group with ID #${id} not found`);
    }
    return systemGroup;
  }

  async update(
    id: number,
    updateSystemGroupDto: UpdateSystemGroupDto,
    logoFile?: Multer.File,
    backgroundImageFile?: Multer.File,
  ): Promise<SystemGroup> {
    const systemGroup = await this.findOne(id);

    if (logoFile) {
      updateSystemGroupDto.logo = logoFile.path;
    }
    if (backgroundImageFile) {
      updateSystemGroupDto.backgroundImage = backgroundImageFile.path;
    }

    Object.assign(systemGroup, updateSystemGroupDto);
    return await this.systemGroupRepository.save(systemGroup);
  }

  async remove(id: number): Promise<{ message: string }> {
    const systemGroup = await this.findOne(id);
    await this.systemGroupRepository.remove(systemGroup);
    return { message: `System group with ID #${id} has been removed` };
  }
}
