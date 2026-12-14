import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Like, MoreThanOrEqual, Repository } from 'typeorm';
import { CreateEquipamentoDto } from './dto/create-equipamento.dto.js';
import { UpdateEquipamentoDto } from './dto/update-equipamento.dto.js';
import { Equipamento } from './entities/equipamento.entity.js';

const CATEGORIAS = ['NOTEBOOK', 'MONITOR', 'PROJETOR', 'OUTROS'];
const STATUS = ['DISPONIVEL', 'EMPRESTADO', 'MANUTENCAO'];

@Injectable()
export class EquipamentosService {
  constructor(
    @InjectRepository(Equipamento)
    private readonly equipamentosRepository: Repository<Equipamento>,
  ) {}

  private async salvarEquipamento(
    equipamento: Equipamento,
  ): Promise<Equipamento> {
    try {
      return await this.equipamentosRepository.save(equipamento);
    } catch (e: unknown) {
      const err = e as { code?: string };
      if (err?.code === 'ER_DUP_ENTRY') {
        throw new ConflictException(
          `Já existe um equipamento com o patrimônio ${equipamento.patrimonio}`,
        );
      }
      throw e;
    }
  }

  create(createEquipamentoDto: CreateEquipamentoDto): Promise<Equipamento> {
    const equipamento =
      this.equipamentosRepository.create(createEquipamentoDto);
    return this.salvarEquipamento(equipamento);
  }

  findAll(
    nome?: string,
    categoria?: string,
    status?: string,
    valorMin?: number,
  ): Promise<Equipamento[]> {
    if (categoria && !CATEGORIAS.includes(categoria)) {
      throw new BadRequestException(
        'categoria deve ser NOTEBOOK, MONITOR, PROJETOR ou OUTROS',
      );
    }
    if (status && !STATUS.includes(status)) {
      throw new BadRequestException(
        'status deve ser DISPONIVEL, EMPRESTADO ou MANUTENCAO',
      );k
    }
    if (valorMin !== undefined && valorMin < 0) {
      throw new BadRequestException('valorMin deve ser maior ou igual a zero');
    }

    const where: FindOptionsWhere<Equipamento> = {};
k
    if (nome) {
      where.nome = Like(`%${nome}%`);
    }
    if (categoria) {
      where.categoria = categoria;
    }
    if (status) {
      where.status = status;
    }
    if (valorMin !== undefined) {
      where.valor = MoreThanOrEqual(valorMin);
    }

    return this.equipamentosRepository.find({
      where,
      order: { nome: 'ASC' },
    });
  }

  async findOnePatrimonio(patrimonio: string): Promise<Equipamento> {
    const equipamento = await this.equipamentosRepository.findOneBy({
      patrimonio,
    });
    if (!equipamento) {
      throw new NotFoundException(
        `Equipamento com o patrimônio ${patrimonio} não encontrado`,
      );
    }
    return equipamento;
  }

  async findOne(id: number): Promise<Equipamento> {
    const equipamento = await this.equipamentosRepository.findOneBy({ id });
    if (!equipamento) {
      throw new NotFoundException(`Equipamento com o id ${id} não encontrado`);
    }
    return equipamento;
  }

  async update(
    id: number,
    updateEquipamentoDto: UpdateEquipamentoDto,
  ): Promise<Equipamento> {
    const equipamento = await this.equipamentosRepository.preload({
      id,
      ...updateEquipamentoDto,
    });

    if (!equipamento) {
      throw new NotFoundException(`Equipamento com o id ${id} não encontrado`);
    }

    return this.salvarEquipamento(equipamento);
  }

  async remove(id: number): Promise<void> {
    const equipamento = await this.findOne(id);

    if (equipamento.status === 'EMPRESTADO') {
      throw new ConflictException(
        'Equipamento emprestado não pode ser removido',
      );
    }

    await this.equipamentosRepository.remove(equipamento);
  }
}
