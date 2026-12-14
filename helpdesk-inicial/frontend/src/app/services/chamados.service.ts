import { HttpClient } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { Router } from "@angular/router";
import { environment } from "../../environments/environment";
import { Chamado } from "../models/chamado.model";

@Injectable({providedIn: 'root'})
export class ChamadosService {
    private http = inject(HttpClient);
    private router = inject(Router)
    private urlBase = `${environment.apiUrl}/chamados`

    obterTodos(){
        return this.http.get<Chamado[]>(this.urlBase);
    }

    remover(id: number) {
        return this.http.delete<void>(`${this.urlBase}/${id}`);
    }

    obterPeloId(id: number | string){
        return this.http.get<Chamado>(`${this.urlBase}/${id}`)
    }
    
    alterar(dados: Omit<Chamado, 'id'>) {
        return this.http.put<Chamado>(this.urlBase, dados)
    }
}