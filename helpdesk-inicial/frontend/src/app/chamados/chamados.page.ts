import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { IonButton, IonButtons, IonCol, IonContent, IonGrid, IonHeader, IonRow, IonTitle, IonToolbar } from '@ionic/angular';
import { Chamado } from '../models/chamado.model';
import { AuthService } from '../services/auth.service';
import { ChamadosService } from '../services/chamados.service';

@Component({
  selector: 'app-chamados',
  templateUrl: './chamados.page.html',
  styleUrls: ['./chamados.page.scss'],
  imports: [IonContent, IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule, IonGrid, IonRow, IonCol, IonButton, IonButtons],
})
export class ChamadosPage implements OnInit {
  private service = inject(ChamadosService)
  private router = inject(Router)
  protected chamados = signal<Chamado[]>([])
  private authService = inject(AuthService)
  
  ionViewDidEnter() {
    this.carregar()
  }
  
  protected carregar() {
    this.service.obterTodos().subscribe({
      next: (lista) => this.chamados.set(lista),
      error: (e) => console.error(e),
    })
  }

  protected logout() {
    this.authService.logout();
    this.router.navigate(['/login'])
  }

  protected remover(id: number) {
    if (!id){
      console.log(`id ${id} nao existente`)
      return;
    }

    this.service.remover(id).subscribe({
      next: () => this.chamados.update((atual) => atual.filter((a) => a.id !== id)),
      error: (e) => console.error(e)
    })
  }

  protected editar(id: number) {
      console.log("button editar")
      this.router.navigate(['/editar', id]);
    }

  constructor() {}

  ngOnInit() {}


}
