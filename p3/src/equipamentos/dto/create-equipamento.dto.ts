import { categoria } from "../entities/categoria.js";
import { status } from "../entities/status.js";
import { IsNotEmpty, IsNumber, IsOptional, IsString, MaxLength, Min} from 'class-validator'

export class CreateEquipamentoDto {
    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    nome: string;

    @IsString()
    @IsNotEmpty()
    @MaxLength(9)
    patrimonio: string;


    @IsString()
    categoria: string;

    @IsString()
    @IsOptional()
    status: string;

    @IsString()
    @IsOptional()
    localizacao?: string;

    @IsNumber({maxDecimalPlaces: 2})
    @Min(0)
    valor: number;
}