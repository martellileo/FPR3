import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import { CreateLivroDto } from './dto/create-livro.dto';
import { UpdateLivroDto } from './dto/update-livro.dto';
import { LivrosService } from './livros.service';

@Controller('livros')
export class LivrosController {
    constructor(private readonly livrosService: LivrosService) { }

    @Get()
    findAll() {
        return this.livrosService.findAll();
    }

    @Get("find")
    findByTitulo(@Query('titulo') titulo: string) {
        return this.livrosService.findByTitulo(titulo)
    }

    @Post()
    create(@Body() dto: CreateLivroDto) {
        return this.livrosService.create(dto);
    }

    @Get(':id')
        findOne(@Param('id', ParseIntPipe) id: number) {
        return this.livrosService.findOne(id);
    }

    @Patch('id')
    update(
        @Param('id', ParseIntPipe) id: number,
        @Body() dto: UpdateLivroDto,
    ) {
        return this.livrosService.update(id, dto)
    }

    @Delete(':id')
    @HttpCode(HttpStatus.NO_CONTENT)
    remove(@Param('id', ParseIntPipe) id: number) {
        return this.livrosService.remove(id);
    }
}
