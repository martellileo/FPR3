import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateDrinkDto } from './dto/create-drink.dto.js';
import { UpdateDrinkDto } from './dto/update-drink.dto.js';
import { InjectRepository } from '@nestjs/typeorm';
import { ILike, Repository } from 'typeorm';
import { Drink } from './entities/drink.entity.js';

@Injectable()
export class DrinksService {
  constructor(@InjectRepository(Drink) private repo: Repository<Drink>) {}

  private async salvar(drink: Drink): Promise<Drink> {
    try {
      return await this.repo.save(drink);
    } catch (e: any) {
      if (e?.code === 'ER_DUP_ENTRY') {
        throw new ConflictException(`Já existe um drink com o nome ${drink.nome}`);
      }
      throw e;
    }
  }

  create(createDrinkDto: CreateDrinkDto) {
    const drink = this.repo.create(createDrinkDto);
    return this.salvar(drink);
  }

  findAll(baseAlcoolica?: string, page = 1, limit = 10) {
    const take = Math.max(1, limit);
    const skip = (Math.max(1, page) - 1) * take;

    return this.repo.find({
      where: baseAlcoolica ? { baseAlcoolica: ILike(`%${baseAlcoolica}%`) } : {},
      order: { id: 'ASC' },
      take,
      skip,
    });
  }

  findByNome(nome: string) {
    return this.repo.find({
      where: { nome: ILike(`%${nome}%`) },
      order: { id: 'ASC' },
    });
  }

  async findOne(id: number) {
    const drink = await this.repo.findOneBy({ id });
    if (!drink) {
      throw new NotFoundException(`Drink #${id} não encontrado`);
    }
    return drink;
  }

  async update(id: number, updateDrinkDto: UpdateDrinkDto) {
    const drink = await this.repo.preload({ id, ...updateDrinkDto });
    if (!drink) {
      throw new NotFoundException(`Drink #${id} não encontrado`);
    }
    return this.salvar(drink);
  }

  async remove(id: number) {
    const drink = await this.findOne(id);
    await this.repo.softRemove(drink);
  }

}
