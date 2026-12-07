import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ILike, Repository } from 'typeorm';
import { CreateLivroDto } from './dto/create-livro.dto';
import { UpdateLivroDto } from './dto/update-livro.dto';
import { Livro } from './entities/livro.entity';

@Injectable()
export class LivrosService {
  constructor(
    @InjectRepository(Livro)
    private readonly livrosRepository: Repository<Livro>,
  ) {}

  private async salvar(livro: Livro): Promise<Livro> {
    try {
      return await this.livrosRepository.save(livro);
    } catch (erro: unknown) {
      if ((erro as { code?: string })?.code === 'ER_DUP_ENTRY') {
        throw new ConflictException('Já existe um livro cadastrado com este ISBN');
      }
      throw erro;
    }
  }

  // CREATE (Ex 1: trata duplicidade de ISBN -> 409 Conflict)
  create(dto: CreateLivroDto): Promise<Livro> {
    const livro = this.livrosRepository.create(dto);
    return this.salvar(livro);
  }

  // READ todos + filtro por autor (Ex 2) + paginação page/limit (Ex 3)
  findAll(autor?: string, page = 1, limit = 10): Promise<Livro[]> {
    const take = Math.max(1, limit);
    const skip = (Math.max(1, page) - 1) * take;

    return this.livrosRepository.find({
      where: autor ? { autor } : {},
      order: { id: 'ASC' },
      take,
      skip,
    });
  }

  // Busca parcial por título (feita em aula com ILike)
  findByTitulo(titulo: string): Promise<Livro[]> {
    return this.livrosRepository.find({
      where: { titulo: ILike(`%${titulo}%`) },
    });
  }

  // READ um
  async findOne(id: number): Promise<Livro> {
    const livro = await this.livrosRepository.findOneBy({ id });
    if (!livro) {
      throw new NotFoundException(`Livro com id ${id} não encontrado`);
    }
    return livro;
  }

  // UPDATE
  async update(id: number, dto: UpdateLivroDto): Promise<Livro> {
    const livro = await this.livrosRepository.preload({ id, ...dto });
    if (!livro) {
      throw new NotFoundException(`Livro com id ${id} não encontrado`);
    }
    return this.salvar(livro);
  }

  // DELETE lógico / Soft Delete (Ex 4: @DeleteDateColumn + softRemove)
  async remove(id: number): Promise<void> {
    const livro = await this.findOne(id);
    await this.livrosRepository.softRemove(livro);
  }
}
