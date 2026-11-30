import { IsInt, IsNotEmpty, IsNumber, IsOptional, IsString, Max, MaxLength, Min } from "class-validator";

export class CreateLivroDto {

    @IsString()
    @IsNotEmpty()
    @MaxLength(150)
    titulo: string;

    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    autor: string;

    @IsOptional()
    @IsInt()
    @Min(2000)
    @Max(2100)
    anoPublicacao?: number;

    @IsOptional()
    @IsNumber({ maxDecimalPlaces: 2 })
    @Min(0)
    preco?: number;

}

