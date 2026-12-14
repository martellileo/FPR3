import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Chamado } from './chamado.entity';
import { ChamadosController } from './chamados.controller';
import { ChamadosSeed } from './chamados.seed';
import { ChamadosService } from './chamados.service';

@Module({
  imports: [TypeOrmModule.forFeature([Chamado])],
  controllers: [ChamadosController],
  providers: [ChamadosService, ChamadosSeed],
})
export class ChamadosModule {}
