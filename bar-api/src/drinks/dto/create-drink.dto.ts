import {
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateDrinkDto {
    @IsString()
    @IsNotEmpty()
    @MaxLength(120)
    nome: string;

    @IsString()
    @IsNotEmpty()
    @MaxLength(80)
    baseAlcoolica: string;

    @IsOptional()
    @IsString()
    @MaxLength(255)
    ingredientes?: string | null;

    @IsOptional()
    @IsNumber()
    volumeMl?: number | null;

    @IsOptional()
    @IsBoolean()
    alcoolico?: boolean;

    @IsOptional()
    @IsNumber({ maxDecimalPlaces: 2 })
    @Min(0)
    preco?: number;

    @IsOptional()
    @IsInt()
    @Min(1)
    categoriaId?: number | null;
}
