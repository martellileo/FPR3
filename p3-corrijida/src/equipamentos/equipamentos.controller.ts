import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseFloatPipe,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { CreateEquipamentoDto } from './dto/create-equipamento.dto.js';
import { UpdateEquipamentoDto } from './dto/update-equipamento.dto.js';
import { EquipamentosService } from './equipamentos.service.js';

@Controller('equipamentos')
export class EquipamentosController {
  constructor(private readonly equipamentosService: EquipamentosService) {}

  @Post()
  create(@Body() createEquipamentoDto: CreateEquipamentoDto) {
    return this.equipamentosService.create(createEquipamentoDto);
  }

  @Get()
  findAll(
    @Query('nome') nome?: string,
    @Query('categoria') categoria?: string,
    @Query('status') status?: string,
    @Query('valorMin', new ParseFloatPipe({ optional: true }))
    valorMin?: number,
  ) {
    return this.equipamentosService.findAll(nome, categoria, status, valorMin);
  }

  @Get('patrimonio/:patrimonio')
  findPatrimonio(@Param('patrimonio') patrimonio: string) {
    return this.equipamentosService.findOnePatrimonio(patrimonio);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.equipamentosService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateEquipamentoDto: UpdateEquipamentoDto,
  ) {
    return this.equipamentosService.update(id, updateEquipamentoDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.equipamentosService.remove(id);
  }
}
