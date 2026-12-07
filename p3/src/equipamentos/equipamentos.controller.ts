import { Controller, Get, Post, Body, Patch, Param, Delete, HttpCode, HttpStatus, ParseIntPipe, Query } from '@nestjs/common';
import { EquipamentosService } from './equipamentos.service.js';
import { CreateEquipamentoDto } from './dto/create-equipamento.dto.js';
import { UpdateEquipamentoDto } from './dto/update-equipamento.dto.js';
import { optionalRequire } from '@nestjs/core/internal';

@Controller('equipamentos')
export class EquipamentosController {
  constructor(private readonly equipamentosService: EquipamentosService) {}

  @Post()
  create(@Body() createEquipamentoDto: CreateEquipamentoDto) {
    return this.equipamentosService.create(createEquipamentoDto);
  }

  @Get()
  findAll(
    @Query('nome',) nome?: string,
    @Query('categoria') categoria?: string,
    @Query('status') status?: string,
    @Query('valor') valorMin?: number
  ) {
    return this.equipamentosService.findAll(nome, categoria, status, valorMin);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: string) {
    return this.equipamentosService.findOne(+id);
  }

  @Get('/patrimonio/:patrimonio')
  findPatrimonio(@Param('patrimonio') patrimonio: string) {
    return this.equipamentosService.findOnePatrimonio(patrimonio);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateEquipamentoDto: UpdateEquipamentoDto) {
    return this.equipamentosService.update(+id, updateEquipamentoDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseIntPipe) id: string) {
    return this.equipamentosService.remove(+id);
  }
}
