import { IsIn, IsNotEmpty, IsOptional, IsString, Max, Min } from 'class-validator';

const PRIORIDADE = ["BAIXA", "MEDIA", "ALTA"];
const STATUS = ["ABERTO", "EM_ANDAMENTO", "FECHADO"]

export class CreateChamadoDto {
    
    @IsString()
    @IsNotEmpty()
    @Min(5)
    @Max(100)
    titulo: string;

    @IsString()
    @IsNotEmpty()
    descricao: string;

    @IsString()
    @IsNotEmpty()
    solicitante: string;
    
    @IsIn(PRIORIDADE)
    @IsString()
    @IsOptional()
    prioridade?: string;

    @IsIn(STATUS)
    @IsString()
    @IsOptional()
    status?: string;
}