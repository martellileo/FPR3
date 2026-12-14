import { Injectable } from '@nestjs/common';
import { CreateChamadogDto } from './dto/create-chamadog.dto';
import { UpdateChamadogDto } from './dto/update-chamadog.dto';

@Injectable()
export class ChamadogService {
  create(createChamadogDto: CreateChamadogDto) {
    return 'This action adds a new chamadog';
  }

  findAll() {
    return `This action returns all chamadog`;
  }

  findOne(id: number) {
    return `This action returns a #${id} chamadog`;
  }

  update(id: number, updateChamadogDto: UpdateChamadogDto) {
    return `This action updates a #${id} chamadog`;
  }

  remove(id: number) {
    return `This action removes a #${id} chamadog`;
  }
}
