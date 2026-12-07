import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateUsuarioDto } from './dto/create-usuario.dto';
import { UpdateUsuarioDto } from './dto/update-usuario.dto';
import { Usuario } from './entities/usuario.entity';

@Injectable()
export class UsuariosService {
  constructor(
    @InjectRepository(Usuario)
    private readonly usuariosRepository: Repository<Usuario>,
  ) {}

  private async salvar(usuario: Usuario): Promise<Usuario> {
    try {
      return await this.usuariosRepository.save(usuario);
    } catch (erro: unknown) {
      if ((erro as { code?: string })?.code === 'ER_DUP_ENTRY') {
        throw new ConflictException('Já existe um usuário com este e-mail');
      }
      throw erro;
    }
  }

  create(dto: CreateUsuarioDto): Promise<Usuario> {
    const usuario = this.usuariosRepository.create(dto);
    return this.salvar(usuario);
  }

  findAll(): Promise<Usuario[]> {
    return this.usuariosRepository.find({ order: { id: 'ASC' } });
  }

  async findOne(id: number): Promise<Usuario> {
    const usuario = await this.usuariosRepository.findOneBy({ id });
    if (!usuario) {
      throw new NotFoundException(`Usuário com id ${id} não encontrado`);
    }
    return usuario;
  }

  async update(id: number, dto: UpdateUsuarioDto): Promise<Usuario> {
    const usuario = await this.usuariosRepository.preload({ id, ...dto });
    if (!usuario) {
      throw new NotFoundException(`Usuário com id ${id} não encontrado`);
    }
    return this.salvar(usuario);
  }

  async remove(id: number): Promise<void> {
    const usuario = await this.findOne(id);
    await this.usuariosRepository.remove(usuario);
  }
}
