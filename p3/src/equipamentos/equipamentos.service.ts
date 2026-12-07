import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateEquipamentoDto } from './dto/create-equipamento.dto.js';
import { UpdateEquipamentoDto } from './dto/update-equipamento.dto.js';
import { InjectRepository } from '@nestjs/typeorm';
import { Equipamento } from './entities/equipamento.entity.js';
import { ILike, Repository } from 'typeorm';
import { EQUALS } from 'class-validator';

@Injectable()
export class EquipamentosService {
  constructor(@InjectRepository(Equipamento) private readonly equipamentosRepository: Repository<Equipamento>) {}

  async validar(equipamento: Equipamento): Promise<Equipamento> {
    try {
      return await this.equipamentosRepository.save(equipamento);
    } catch (e: any) {
      if (e?.code === 'ER_DUP_ENTRY') {
        throw new ConflictException(`Já existe um equipamento com o patrimonio ${equipamento.patrimonio}`);
      }
      throw e;
    }
  }

  // CREATE
  create(createEquipamentoDto: CreateEquipamentoDto): Promise<Equipamento> {
    const equipamento = this.equipamentosRepository.create(createEquipamentoDto);

    //categoria fora do "enum"
    if(equipamento.categoria === "NOTEBOOK" || equipamento.categoria === "MONITOR" || equipamento.categoria === "PROJETOR" || equipamento.categoria === "OUTROS"){
      return this.validar(equipamento);
    } else {
      throw new BadRequestException(`Categoria inexistente`)
    }

    return this.validar(equipamento);
  }

  findAll(nome?: string, categoria?: string, status?: string, valorMin?: number): Promise<Equipamento[]> {
    if(status == "INVALIDO") {
      throw new BadRequestException(`Status ${status} inexistente`)
    }
    
    return this.equipamentosRepository.find(
      {
        where: nome ? { nome: ILike(`%${nome}%`) } : categoria ? { categoria } : status ? { status } : valorMin ? {} : {},
        order: {nome: 'ASC'}
      },
    );
  }

  async findOnePatrimonio(patrimonio: string) {
    const equipamento = await this.equipamentosRepository.findOneBy({patrimonio})
    if(!equipamento){
      throw new NotFoundException(`Equipamento com o patrimonio ${patrimonio} não encontrado`)
    }
    return equipamento;
  }

  async findOne(id: number): Promise<Equipamento> {
    const equipamento = await this.equipamentosRepository.findOneBy({id});
    if(!equipamento){
      throw new NotFoundException(`Equipamento com o id ${id} não encontrado`)
    }
    return equipamento;
  }

  async update(id: number, updateEquipamentoDto: UpdateEquipamentoDto): Promise<Equipamento> {
    const equipamento = await this.equipamentosRepository.preload({id, ...updateEquipamentoDto});

    if(!equipamento){
      throw new NotFoundException(`Equipamento com o id ${id} não encontrado`)
    }
    return this.validar(equipamento);
  }

  async remove(id: number): Promise<void> {
    const equipamento = await this.findOne(id);

    if(equipamento.status === "EMPRESTADO") {
      throw new ConflictException(`Equipamento Emprestado não pode ser removido`)
    }

    await this.equipamentosRepository.remove(equipamento);
  }
}
