import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Usuario } from '../usuarios/entities/usuario.entity';
import { Livro } from './entities/livro.entity';
import { LivrosController } from './livros.controller';
import { LivrosService } from './livros.service';

@Module({
  imports: [TypeOrmModule.forFeature([Livro, Usuario])],
  controllers: [LivrosController],
  providers: [LivrosService]
})
export class LivrosModule {}
