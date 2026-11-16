import {
  Body,
  Controller,
  Delete,
  Get,
  NotFoundException,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import type { Pessoa } from './app.service';
import { AppService } from './app.service';

@Controller('api/pessoas')
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  listar(@Query('nome') nome?: string): Pessoa[] {
    if (nome) {
      return this.appService.obterPeloNome(nome);
    }
    return this.appService.obterTodas();
  }

  @Get(':id')
  buscarPorId(@Param('id') id: string): Pessoa {
    const pessoa = this.appService.obterPeloId(Number(id));
    if (!pessoa) {
      throw new NotFoundException(`Pessoa com ID ${id} não encontrada.`);
    }
    return pessoa;
  }

  @Post()
  adicionar(@Body() novaPessoa: Pessoa): Pessoa {
    return this.appService.adicionar(novaPessoa);
  }

  @Delete(':id')
  excluir(@Param('id') id: string) {
    const removido = this.appService.excluir(Number(id));
    if (!removido) {
      throw new NotFoundException(`Pessoa com ID ${id} não encontrada.`);
    }
    return { mensagem: `Pessoa com ID ${id} excluída com sucesso.` };
  }
}
