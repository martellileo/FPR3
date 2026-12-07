import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

import { Venda } from '../models/venda.model';
import { environment } from '../../environments/environment';

@Injectable({ 
  providedIn: 'root' 
})
export class VendaService {
  private httpClient = inject(HttpClient);
  private urlBase = environment.api + '/vendas';

  public listar() {
    return this.httpClient.get<Venda[]>(this.urlBase);
  }

  public excluir(id: number | string) {
    return this.httpClient.delete<void>(`${this.urlBase}/${id}`);
  }
}
