import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateCategoriaDto } from './dto/create-categoria.dto.js';
import { UpdateCategoriaDto } from './dto/update-categoria.dto.js';
import { Categoria } from './entities/categoria.entity.js';

@Injectable()
export class CategoriasService {
  constructor(
    @InjectRepository(Categoria)
    private readonly repo: Repository<Categoria>,
  ) {}

  private async salvar(categoria: Categoria): Promise<Categoria> {
    try {
      return await this.repo.save(categoria);
    } catch (e: any) {
      if (e?.code === 'ER_DUP_ENTRY') {
        throw new ConflictException(
          `Já existe uma categoria com o nome ${categoria.nome}`,
        );
      }
      throw e;
    }
  }

  create(createCategoriaDto: CreateCategoriaDto) {
    const categoria = this.repo.create(createCategoriaDto);
    return this.salvar(categoria);
  }

  findAll() {
    return this.repo.find({ order: { id: 'ASC' } });
  }

  async findOne(id: number) {
    const categoria = await this.repo.findOne({
      where: { id },
      relations: { drinks: true },
    });
    if (!categoria) {
      throw new NotFoundException(`Categoria #${id} não encontrada`);
    }
    return categoria;
  }

  async update(id: number, updateCategoriaDto: UpdateCategoriaDto) {
    const categoria = await this.repo.preload({ id, ...updateCategoriaDto });
    if (!categoria) {
      throw new NotFoundException(`Categoria #${id} não encontrada`);
    }
    return this.salvar(categoria);
  }

  async remove(id: number) {
    const categoria = await this.findOne(id);
    await this.repo.remove(categoria);
  }
}
