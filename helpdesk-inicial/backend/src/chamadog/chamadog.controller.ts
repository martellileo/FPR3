import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { ChamadogService } from './chamadog.service';
import { CreateChamadogDto } from './dto/create-chamadog.dto';
import { UpdateChamadogDto } from './dto/update-chamadog.dto';

@Controller('chamadog')
export class ChamadogController {
  constructor(private readonly chamadogService: ChamadogService) {}

  @Post()
  create(@Body() createChamadogDto: CreateChamadogDto) {
    return this.chamadogService.create(createChamadogDto);
  }

  @Get()
  findAll() {
    return this.chamadogService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.chamadogService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateChamadogDto: UpdateChamadogDto) {
    return this.chamadogService.update(+id, updateChamadogDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.chamadogService.remove(+id);
  }
}
