import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { PortalUserService } from './portal-user.service';
import { CreatePortalUserDto } from './dto/create-portal-user.dto';
import { UpdatePortalUserDto } from './dto/update-portal-user.dto';

@Controller('portal-user')
export class PortalUserController {
  constructor(private readonly portalUserService: PortalUserService) {}

  @Post()
  async create(@Body() createPortalUserDto: CreatePortalUserDto) {
    return await this.portalUserService.create(createPortalUserDto);
  }

  @Get()
  async findAll() {
    return await this.portalUserService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return await this.portalUserService.findOne(+id);
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() updatePortalUserDto: UpdatePortalUserDto) {
    return await this.portalUserService.update(+id, updatePortalUserDto);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return await this.portalUserService.remove(+id);
  }
}
