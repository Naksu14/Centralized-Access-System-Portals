import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import type { Multer } from 'multer';
import { Repository } from 'typeorm';
import { CreateSystemDetailDto } from './dto/create-system-detail.dto';
import { UpdateSystemDetailDto } from './dto/update-system-detail.dto';
import { SystemDetail } from './entities/system-detail.entity';
import { SystemCredential } from './entities/system-credential.entity';
import { CreateSystemCredentialDto } from './dto/create-system-credential.dto';
import { UpdateSystemCredentialDto } from './dto/update-system-credential.dto';
import { decryptCredential, encryptCredential } from './credential-crypto';

@Injectable()
export class SystemDetailsService {
  constructor(
    @InjectRepository(SystemDetail)
    private readonly systemDetailRepository: Repository<SystemDetail>,
    @InjectRepository(SystemCredential)
    private readonly systemCredentialRepository: Repository<SystemCredential>,
  ) {}

  private serializeCredential(credential: SystemCredential, role: 'admin' | 'user' = 'admin') {
    const base = {
      id: credential.id,
      systemDetailId: credential.systemDetailId,
      label: credential.label,
      visibleToRole: credential.visibleToRole,
      note: credential.note || '',
      sortOrder: credential.sortOrder || 0,
      createdAt: credential.createdAt,
      updatedAt: credential.updatedAt,
    };

    if (role !== 'admin') {
      return {
        ...base,
        username: 'Protected',
        password: null,
      };
    }

    return {
      ...base,
      username: decryptCredential(credential.usernameEncrypted),
      password: decryptCredential(credential.passwordEncrypted),
    };
  }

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

  async findCredentials(systemDetailId: number, role: 'admin' | 'user') {
    await this.findOne(systemDetailId);

    const credentials = await this.systemCredentialRepository
      .createQueryBuilder('credential')
      .addSelect('credential.usernameEncrypted')
      .addSelect('credential.passwordEncrypted')
      .where('credential.systemDetailId = :systemDetailId', { systemDetailId })
      .andWhere(role === 'admin' ? '1 = 1' : 'credential.visibleToRole = :role', { role })
      .orderBy('credential.sortOrder', 'ASC')
      .addOrderBy('credential.id', 'ASC')
      .getMany();

    return credentials.map((credential) => this.serializeCredential(credential, role));
  }

  async createCredential(systemDetailId: number, dto: CreateSystemCredentialDto) {
    await this.findOne(systemDetailId);
    const credential = this.systemCredentialRepository.create({
      systemDetailId,
      label: dto.label,
      visibleToRole: (dto.visibleToRole || 'user').trim().toLowerCase(),
      usernameEncrypted: encryptCredential(dto.username),
      passwordEncrypted: encryptCredential(dto.password),
      note: dto.note,
      sortOrder: dto.sortOrder ?? 0,
    });

    const savedCredential = await this.systemCredentialRepository.save(credential);
    return this.serializeCredential(savedCredential, 'admin');
  }

  async updateCredential(systemDetailId: number, credentialId: number, dto: UpdateSystemCredentialDto) {
    const credential = await this.systemCredentialRepository
      .createQueryBuilder('credential')
      .addSelect('credential.usernameEncrypted')
      .addSelect('credential.passwordEncrypted')
      .where('credential.id = :credentialId', { credentialId })
      .andWhere('credential.systemDetailId = :systemDetailId', { systemDetailId })
      .getOne();

    if (!credential) {
      throw new NotFoundException(`Credential with ID #${credentialId} not found for system #${systemDetailId}`);
    }

    if (dto.label !== undefined) credential.label = dto.label;
    if (dto.visibleToRole !== undefined) credential.visibleToRole = dto.visibleToRole.trim().toLowerCase();
    if (dto.username !== undefined) credential.usernameEncrypted = encryptCredential(dto.username);
    if (dto.password !== undefined) credential.passwordEncrypted = encryptCredential(dto.password);
    if (dto.note !== undefined) credential.note = dto.note;
    if (dto.sortOrder !== undefined) credential.sortOrder = dto.sortOrder;

    const savedCredential = await this.systemCredentialRepository.save(credential);
    return this.serializeCredential(savedCredential, 'admin');
  }

  async removeCredential(systemDetailId: number, credentialId: number): Promise<{ message: string }> {
    const credential = await this.systemCredentialRepository.findOne({
      where: { id: credentialId, systemDetailId },
    });

    if (!credential) {
      throw new NotFoundException(`Credential with ID #${credentialId} not found for system #${systemDetailId}`);
    }

    await this.systemCredentialRepository.remove(credential);
    return { message: `Credential with ID #${credentialId} has been removed` };
  }
}
