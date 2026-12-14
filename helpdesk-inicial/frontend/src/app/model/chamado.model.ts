export interface Chamado {
    id?: number;
    titulo: string;
    descricao: string;
    solicitante: string;
    prioridade?: string;
    status?: string;
}