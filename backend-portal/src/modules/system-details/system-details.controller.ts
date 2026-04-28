import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Multer } from 'multer';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { SystemDetailsService } from './system-details.service';
import { CreateSystemDetailDto } from './dto/create-system-detail.dto';
import { UpdateSystemDetailDto } from './dto/update-system-detail.dto';
import { CreateSystemCredentialDto } from './dto/create-system-credential.dto';
import { UpdateSystemCredentialDto } from './dto/update-system-credential.dto';

const storage = diskStorage({
  destination: './uploads/systems',
  filename: (req, file, cb) => {
    const randomName = Array(32)
      .fill(null)
      .map(() => Math.round(Math.random() * 16).toString(16))
      .join('');
    cb(null, `${randomName}${extname(file.originalname)}`);
  },
});

@Controller('system-details')
export class SystemDetailsController {
  constructor(private readonly systemDetailsService: SystemDetailsService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @UseInterceptors(
    FileInterceptor('logo', {
      storage,
      fileFilter: (req, file, cb) => {
        const allowedMimes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
        if (allowedMimes.includes(file.mimetype)) {
          cb(null, true);
        } else {
          cb(new BadRequestException('Invalid file type'), false);
        }
      },
      limits: { fileSize: 5 * 1024 * 1024 },
    }),
  )
  async create(
    @Body() createSystemDetailDto: CreateSystemDetailDto,
    @UploadedFile() logoFile?: Multer.File,
  ) {
    return await this.systemDetailsService.create(createSystemDetailDto, logoFile);
  }

  @Get()
  async findAll() {
    return await this.systemDetailsService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return await this.systemDetailsService.findOne(+id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @UseInterceptors(
    FileInterceptor('logo', {
      storage,
      fileFilter: (req, file, cb) => {
        const allowedMimes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
        if (allowedMimes.includes(file.mimetype)) {
          cb(null, true);
        } else {
          cb(new BadRequestException('Invalid file type'), false);
        }
      },
      limits: { fileSize: 5 * 1024 * 1024 },
    }),
  )
  async update(
    @Param('id') id: string,
    @Body() updateSystemDetailDto: UpdateSystemDetailDto,
    @UploadedFile() logoFile?: Multer.File,
  ) {
    return await this.systemDetailsService.update(+id, updateSystemDetailDto, logoFile);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async remove(@Param('id') id: string) {
    return await this.systemDetailsService.remove(+id);
  }

  @Get(':id/credentials')
  @UseGuards(JwtAuthGuard)
  async findCredentials(@Param('id') id: string, @Req() request: any) {
    const requestRole = request.user?.role === 'user' ? 'user' : 'admin';
    return await this.systemDetailsService.findCredentials(+id, requestRole);
  }

  @Post(':id/credentials')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async createCredential(
    @Param('id') id: string,
    @Body() createSystemCredentialDto: CreateSystemCredentialDto,
  ) {
    return await this.systemDetailsService.createCredential(+id, createSystemCredentialDto);
  }

  @Patch(':id/credentials/:credentialId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async updateCredential(
    @Param('id') id: string,
    @Param('credentialId') credentialId: string,
    @Body() updateSystemCredentialDto: UpdateSystemCredentialDto,
  ) {
    return await this.systemDetailsService.updateCredential(+id, +credentialId, updateSystemCredentialDto);
  }

  @Delete(':id/credentials/:credentialId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async removeCredential(@Param('id') id: string, @Param('credentialId') credentialId: string) {
    return await this.systemDetailsService.removeCredential(+id, +credentialId);
  }
}
