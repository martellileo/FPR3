import { Type } from 'class-transformer';
import { IsIn, IsNumber, IsOptional, IsString, Min } from 'class-validator';

const CATEGORIAS = ['NOTEBOOK', 'MONITOR', 'PROJETOR', 'OUTROS'] as const;
const STATUS = ['DISPONIVEL', 'EMPRESTADO', 'MANUTENCAO'] as const;

export class FilterEquipamentoDto {
  @IsOptional()
  @IsString({ message: 'nome deve ser um texto' })
  nome?: string;

  @IsOptional()
  @IsString({ message: 'categoria deve ser um texto' })
  @IsIn(CATEGORIAS, {
    message: 'categoria deve ser NOTEBOOK, MONITOR, PROJETOR ou OUTROS',
  })
  categoria?: string;

  @IsOptional()
  @IsString({ message: 'status deve ser um texto' })
  @IsIn(STATUS, {
    message: 'status deve ser DISPONIVEL, EMPRESTADO ou MANUTENCAO',
  })
  status?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'valorMin deve ser um número' })
  @Min(0, { message: 'valorMin deve ser maior ou igual a zero' })
  valorMin?: number;
}
