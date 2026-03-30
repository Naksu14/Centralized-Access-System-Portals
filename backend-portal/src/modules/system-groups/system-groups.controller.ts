import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseInterceptors,
  UploadedFiles,
  BadRequestException,
  UseGuards,
} from '@nestjs/common';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import type { Multer } from 'multer';
import { SystemGroupsService } from './system-groups.service';
import { CreateSystemGroupDto } from './dto/create-system-group.dto';
import { UpdateSystemGroupDto } from './dto/update-system-group.dto';
import { JwtAuthGuard } from '../../modules/auth/jwt-auth.guard';
import { diskStorage } from 'multer';
import { extname } from 'path';

const storage = diskStorage({
  destination: './uploads/groups',
  filename: (req, file, cb) => {
    const randomName = Array(32)
      .fill(null)
      .map(() => Math.round(Math.random() * 16).toString(16))
      .join('');
    cb(null, `${randomName}${extname(file.originalname)}`);
  },
});

@Controller('system-groups')
export class SystemGroupsController {
  constructor(private readonly systemGroupsService: SystemGroupsService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(
    FileFieldsInterceptor(
      [
        { name: 'logo', maxCount: 1 },
        { name: 'backgroundImage', maxCount: 1 },
      ],
      {
      storage,
      fileFilter: (req, file, cb) => {
        const allowedMimes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
        if (allowedMimes.includes(file.mimetype)) {
          cb(null, true);
        } else {
          cb(new BadRequestException('Invalid file type'), false);
        }
      },
      limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
      },
    ),
  )
  async create(
    @Body() createSystemGroupDto: CreateSystemGroupDto,
    @UploadedFiles()
    files: { logo?: Multer.File[]; backgroundImage?: Multer.File[] },
  ) {
    const logoFile = files?.logo?.[0];
    const backgroundImageFile = files?.backgroundImage?.[0];

    return await this.systemGroupsService.create(
      createSystemGroupDto,
      logoFile,
      backgroundImageFile,
    );
  }

  @Get()
  async findAll() {
    return await this.systemGroupsService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return await this.systemGroupsService.findOne(+id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(
    FileFieldsInterceptor(
      [
        { name: 'logo', maxCount: 1 },
        { name: 'backgroundImage', maxCount: 1 },
      ],
      {
      storage,
      fileFilter: (req, file, cb) => {
        const allowedMimes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
        if (allowedMimes.includes(file.mimetype)) {
          cb(null, true);
        } else {
          cb(new BadRequestException('Invalid file type'), false);
        }
      },
      limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
      },
    ),
  )
  async update(
    @Param('id') id: string,
    @Body() updateSystemGroupDto: UpdateSystemGroupDto,
    @UploadedFiles()
    files: { logo?: Multer.File[]; backgroundImage?: Multer.File[] },
  ) {
    const logoFile = files?.logo?.[0];
    const backgroundImageFile = files?.backgroundImage?.[0];

    return await this.systemGroupsService.update(
      +id,
      updateSystemGroupDto,
      logoFile,
      backgroundImageFile,
    );
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  async remove(@Param('id') id: string) {
    return await this.systemGroupsService.remove(+id);
  }
}
