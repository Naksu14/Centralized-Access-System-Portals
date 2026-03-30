import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import type { Multer } from 'multer';
import { Repository } from 'typeorm';
import { CreateSystemDetailDto } from './dto/create-system-detail.dto';
import { UpdateSystemDetailDto } from './dto/update-system-detail.dto';
import { SystemDetail } from './entities/system-detail.entity';

@Injectable()
export class SystemDetailsService {
  constructor(
    @InjectRepository(SystemDetail)
    private readonly systemDetailRepository: Repository<SystemDetail>,
  ) {}

  async create(
    createSystemDetailDto: CreateSystemDetailDto,
    logoFile?: Multer.File,
  ): Promise<SystemDetail> {
    try {
      const systemDetail = this.systemDetailRepository.create({
        ...createSystemDetailDto,
        groupId: Number(createSystemDetailDto.groupId),
        logo: logoFile ? logoFile.path : createSystemDetailDto.logo,
      });
      return await this.systemDetailRepository.save(systemDetail);
    } catch {
      throw new BadRequestException('Failed to create system detail');
    }
  }

  async findAll(): Promise<SystemDetail[]> {
    return await this.systemDetailRepository.find({ order: { id: 'DESC' } });
  }

  async findOne(id: number): Promise<SystemDetail> {
    const systemDetail = await this.systemDetailRepository.findOne({ where: { id } });
    if (!systemDetail) {
      throw new NotFoundException(`System detail with ID #${id} not found`);
    }
    return systemDetail;
  }

  async update(
    id: number,
    updateSystemDetailDto: UpdateSystemDetailDto,
    logoFile?: Multer.File,
  ): Promise<SystemDetail> {
    const systemDetail = await this.findOne(id);
    const payload: UpdateSystemDetailDto = { ...updateSystemDetailDto };

    if (payload.groupId !== undefined) {
      payload.groupId = Number(payload.groupId);
    }
    if (logoFile) {
      payload.logo = logoFile.path;
    }

    Object.assign(systemDetail, payload);
    return await this.systemDetailRepository.save(systemDetail);
  }

  async remove(id: number): Promise<{ message: string }> {
    const systemDetail = await this.findOne(id);
    await this.systemDetailRepository.remove(systemDetail);
    return { message: `System detail with ID #${id} has been removed` };
  }
}
