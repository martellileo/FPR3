import { Test, TestingModule } from '@nestjs/testing';
import { ChamadogController } from './chamadog.controller';
import { ChamadogService } from './chamadog.service';

describe('ChamadogController', () => {
  let controller: ChamadogController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ChamadogController],
      providers: [ChamadogService],
    }).compile();

    controller = module.get<ChamadogController>(ChamadogController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
