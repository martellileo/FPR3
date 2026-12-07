import { Module } from '@nestjs/common';
import { EquipamentosService } from './equipamentos.service.js';
import { EquipamentosController } from './equipamentos.controller.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Equipamento } from './entities/equipamento.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([Equipamento])],
  controllers: [EquipamentosController],
  providers: [EquipamentosService],
})
export class EquipamentosModule {}
