import {
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

const CATEGORIAS = ['NOTEBOOK', 'MONITOR', 'PROJETOR', 'OUTROS'] as const;
const STATUS = ['DISPONIVEL', 'EMPRESTADO', 'MANUTENCAO'] as const;

export class CreateEquipamentoDto {
  @IsString({ message: 'nome deve ser um texto' })
  @IsNotEmpty({ message: 'nome é obrigatório' })
  @MinLength(3, { message: 'nome deve ter no mínimo 3 caracteres' })
  @MaxLength(100, { message: 'nome deve ter no máximo 100 caracteres' })
  nome: string;

  @IsString({ message: 'patrimonio deve ser um texto' })
  @IsNotEmpty({ message: 'patrimonio é obrigatório' })
  @Matches(/^PAT-\d{5}$/, {
    message: 'patrimonio deve seguir o formato PAT-00000',
  })
  patrimonio: string;

  @IsString({ message: 'categoria deve ser um texto' })
  @IsIn(CATEGORIAS, {
    message: 'categoria deve ser NOTEBOOK, MONITOR, PROJETOR ou OUTROS',
  })
  categoria: string;

  @IsOptional()
  @IsString({ message: 'status deve ser um texto' })
  @IsIn(STATUS, {
    message: 'status deve ser DISPONIVEL, EMPRESTADO ou MANUTENCAO',
  })
  status?: string;

  @IsOptional()
  @IsString({ message: 'localizacao deve ser um texto' })
  @MaxLength(100, { message: 'localizacao deve ter no máximo 100 caracteres' })
  localizacao?: string;

  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'valor deve ser um número com no máximo 2 casas decimais' },
  )
  @IsPositive({ message: 'valor deve ser maior que zero' })
  valor: number;
}
