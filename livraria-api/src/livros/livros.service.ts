import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ILike, Repository } from 'typeorm';
import { Usuario } from '../usuarios/entities/usuario.entity.js';
import { CreateLivroDto } from './dto/create-livro.dto.js';
import { UpdateLivroDto } from './dto/update-livro.dto.js';
import { Livro } from './entities/livro.entity.js';

@Injectable()
export class LivrosService {
    constructor(
        @InjectRepository(Livro)
        private readonly livrosRepository: Repository<Livro>,

        @InjectRepository(Usuario)
        private readonly usuarioRepository: Repository<Usuario>,
    ) { }


    findAll(): Promise<Livro[]> {
        return this.livrosRepository.find({ order: { titulo: 'ASC' } });
    }

    create(dto: CreateLivroDto): Promise<Livro> {
        const livro = this.livrosRepository.create(dto);
        return this.livrosRepository.save(livro);
    }

    async update(id: number, dto: UpdateLivroDto): Promise<Livro> {
        const livro = await this.livrosRepository.preload({ id, ...dto });
        if (!livro) {
            throw new NotFoundException(`Livro com id ${id} não encontrado`);
        }
        return this.livrosRepository.save(livro);
    }

    findByTitulo(titulo: string) {
        return this.livrosRepository.find({
            where: {
                titulo: ILike(`%${titulo}%`)
            }
        })
    }

    async findOne(id: number): Promise<Livro> {
        const livro = await this.livrosRepository.findOneBy({ id});
        if (!livro) {
            throw new NotFoundException(`Livro com id ${id} não encontrado`);
        }
        return livro;
    }

    async remove(id: number): Promise<void> {
        const livro = await this.findOne(id);
        await this.livrosRepository.remove(livro);
    }

}



