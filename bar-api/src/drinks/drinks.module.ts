import { Module } from '@nestjs/common';
import { DrinksService } from './drinks.service.js';
import { DrinksController } from './drinks.controller.js';
import { Drink } from './entities/drink.entity.js';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [TypeOrmModule.forFeature([Drink])],
  controllers: [DrinksController],
  providers: [DrinksService],
})
export class DrinksModule {}
