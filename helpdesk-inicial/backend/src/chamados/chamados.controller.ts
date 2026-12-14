import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, ParseIntPipe, Patch, Query } from '@nestjs/common';
import { ChamadosService } from './chamados.service';
import { UpdateChamadoDto } from './dto/update-chamado.dto';

@Controller('chamados')
export class ChamadosController {
  constructor(private readonly service: ChamadosService) {}

  // TODO: implemente as rotas GET, PUT e DELETE, protegidas com o JwtAuthGuard
  @Get()
  findAll(
    @Query('titulo') titulo = ''){
    return this.service.findAll(titulo);
  }

  @Get(':id')
  findOne(@Param('id') id: number) {
    return this.service.findOne(+id);
  }

  @Get('prioridade/:prioridade')
  findPrioridade(@Query('prioridade') prioridade?: string){
    return this.service.findPrioridade(prioridade);
  }


  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateChamadoDto){
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id)
  }
}
