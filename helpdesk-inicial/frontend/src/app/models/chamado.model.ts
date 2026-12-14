export interface Chamado {
  id: number;
  titulo: string;
  descricao: string;
  solicitante: string;
  prioridade: 'BAIXA' | 'MEDIA' | 'ALTA';
  status: 'ABERTO' | 'EM_ANDAMENTO' | 'FECHADO';
}
