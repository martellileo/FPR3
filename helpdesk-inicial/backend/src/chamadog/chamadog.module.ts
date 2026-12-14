import { Module } from '@nestjs/common';
import { ChamadogService } from './chamadog.service';
import { ChamadogController } from './chamadog.controller';

@Module({
  controllers: [ChamadogController],
  providers: [ChamadogService],
})
export class ChamadogModule {}
