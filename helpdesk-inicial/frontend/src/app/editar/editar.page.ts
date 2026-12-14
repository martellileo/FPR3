import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule, NonNullableFormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { IonContent, IonHeader, IonItem, IonList, IonTitle, IonToolbar } from '@ionic/angular';
import { Chamado } from '../models/chamado.model';
import { ChamadosService } from '../services/chamados.service';

@Component({
  selector: 'app-editar',
  templateUrl: './editar.page.html',
  styleUrls: ['./editar.page.scss'],
  imports: [IonContent, IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule, IonItem, IonList],
})
export class EditarPage implements OnInit {
  private service = inject(ChamadosService);
  private router = inject(Router);
  private formBuilder = inject(NonNullableFormBuilder);
  private route = inject(ActivatedRoute)
  private chamado!: Chamado;

  protected form = this.formBuilder.group({
    id: [0],
    titulo: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(100)]],
    descricao: ['', [Validators.required]],
    solicitante: ['', [Validators.required]],
    prioridade: [''],
    status: [''],
  });

  obterPorId(id: number | string){
    this.service.obterPeloId(id).subscribe({
      next: (chamado) => {
        this.chamado = chamado;
        this.form.setValue(this.chamado);
      },
      error: (e) => console.error(e),
    });
  }

  protected alterar(){
    if (this.form.valid) {
      const chamado: Chamado = this.form.getRawValue();

      this.service.alterar(chamado).subscribe({
        next: () => this.router.navigate(['/chamados']),
        error: (e) => console.error(e)
      })

    }
  }

  constructor() {
    const id = this.route.snapshot.paramMap.get('id')
    if (id) {
      this.obterPorId(id);
      console.log(id)
    }
  }

  ngOnInit() {}
}
