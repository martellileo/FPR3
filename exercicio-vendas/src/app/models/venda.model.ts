import { ItemVenda } from './item-venda.model';

export interface Venda {
  id: number;
  cliente: string;
  data: string;
  itens: ItemVenda[];
}
