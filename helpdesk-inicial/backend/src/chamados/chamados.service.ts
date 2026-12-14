import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Like, Repository } from 'typeorm';
import { Chamado } from './chamado.entity';
import { UpdateChamadoDto } from './dto/update-chamado.dto';

@Injectable()
export class ChamadosService {
  constructor(@InjectRepository(Chamado) private readonly repo: Repository<Chamado>) {}

  // TODO: implemente a listagem, a alteração e a exclusão
  findAll(titulo?: string){
    // const where: FindOptionsWhere<Chamado> = {}
    // if (titulo)
    //   where.titulo = Like(`%${titulo}`);
    return this.repo.find({
      // where: titulo ? {titulo: ILike(`%${ titulo }`)} : {},
      where: [{titulo: Like(`%${titulo}`)}],
      order: {id: 'ASC'}
    })
  }

  findPrioridade(prioridade?: string) {
    const where: FindOptionsWhere<Chamado> = {}
    if(prioridade) 
      where.prioridade = Like(`%${prioridade}`);
     return this.repo.find({
       where,
    })
  }

  async findOne(id: number){
    const item = await this.repo.findOneBy({ id });
    if(!item)
      throw new NotFoundException(`Chamado ${id} não encontrado`)
    return item
  }

  async update(id: number, dto: UpdateChamadoDto) {
    const item = await this.repo.preload( {id, ...dto})

    if (!item)
      throw new NotFoundException(`Chamado ${id} não encontrado`)
    return this.repo.save(item)
  }

  async remove(id: number) {
    const item = await this.findOne(id)
    if(!item)
      throw new NotFoundException(`Chamado ${id} não encontrado`)
    await this.repo.remove(item)
  }
}
