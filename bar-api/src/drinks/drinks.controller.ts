import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { DrinksService } from './drinks.service.js';
import { CreateDrinkDto } from './dto/create-drink.dto.js';
import { UpdateDrinkDto } from './dto/update-drink.dto.js';

@Controller('drinks')
export class DrinksController {
  constructor(private readonly drinksService: DrinksService) {}

  @Post()
  create(@Body() createDrinkDto: CreateDrinkDto) {
    return this.drinksService.create(createDrinkDto);
  }

  @Get()
  findAll(
    @Query('baseAlcoolica') baseAlcoolica?: string,
    @Query('page', new ParseIntPipe({ optional: true })) page = 1,
    @Query('limit', new ParseIntPipe({ optional: true })) limit = 10,
  ) {
    return this.drinksService.findAll(baseAlcoolica, page, limit);
  }

  @Get('find')
  findByNome(@Query('nome') nome = '') {
    return this.drinksService.findByNome(nome);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.drinksService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateDrinkDto: UpdateDrinkDto,
  ) {
    return this.drinksService.update(id, updateDrinkDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.drinksService.remove(id);
  }
}
