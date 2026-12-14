import { Test, TestingModule } from '@nestjs/testing';
import { ChamadogService } from './chamadog.service';

describe('ChamadogService', () => {
  let service: ChamadogService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ChamadogService],
    }).compile();

    service = module.get<ChamadogService>(ChamadogService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
