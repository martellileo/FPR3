import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import {
  IonButton,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonContent,
  IonHeader,
  IonItem,
  IonLabel,
  IonList,
  IonNote,
  IonSelect,
  IonSelectOption,
  IonTitle,
  IonToolbar,
  AlertController,
  ToastController,
} from '@ionic/angular';

import { Venda } from '../models/venda.model';
import { VendaService } from '../services/venda.service';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  imports: [
    IonButton,
    IonCard,
    IonCardContent,
    IonCardHeader,
    IonCardTitle,
    IonContent,
    IonHeader,
    IonItem,
    IonLabel,
    IonList,
    IonNote,
    IonSelect,
    IonSelectOption,
    IonTitle,
    IonToolbar,
    CurrencyPipe,
  ],
})
export class HomePage implements OnInit {
  private readonly vendaService = inject(VendaService);
  private readonly changeDetectorRef = inject(ChangeDetectorRef);
  private readonly alertController = inject(AlertController);
  private readonly toastController = inject(ToastController);

  vendas: Venda[] = [];
  vendaSelecionadaId: number | string | null = null;
  erro = '';

  get vendaSelecionada(): Venda | undefined {
    return this.vendas.find((venda) => String(venda.id) === String(this.vendaSelecionadaId));
  }

  get valorTotal(): number {
    return this.vendaSelecionada?.itens.reduce(
      (total, item) => total + item.quantidade * item.valorUnitario,
      0,
    ) ?? 0;
  }

  ngOnInit(): void {
    this.carregarVendas();
  }

  carregarVendas(): void {
    this.erro = '';
    this.vendaService
      .listar()
      .subscribe({
        next: (vendas) => {
          console.log('Vendas recebidas da API:', vendas);
          this.vendas = vendas;
          this.vendaSelecionadaId = vendas[0]?.id ?? null;
          this.changeDetectorRef.detectChanges();
        },
        error: (erro) => {
          console.error('Erro ao buscar vendas da API:', erro);
          this.erro = 'Não foi possível carregar as vendas. Verifique se a API está disponível.';
          this.mostrarMensagem(this.erro, 'danger');
        },
      });
  }

  selecionarVenda(id: number | string): void {
    this.vendaSelecionadaId = id;
  }

  async alertOpen(id: number | string): Promise<void> {
    const alerta = await this.alertController.create({
      header: 'Confirmar exclusão',
      message: `Deseja realmente excluir a venda #${id}?`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { text: 'Sim', role: 'destructive', handler: () => this.remover(id) },
      ],
    });

    await alerta.present();
  }

  remover(id: number | string): void {
    const venda = this.vendas.find((item) => String(item.id) === String(id));

    if (!venda) {
      return;
    }

    this.erro = '';
    this.vendaService.excluir(venda.id).subscribe({
      next: () => {
        this.vendas = this.vendas.filter((item) => item.id !== venda.id);
        this.vendaSelecionadaId = this.vendas[0]?.id ?? null;
        this.mostrarMensagem('Venda excluída com sucesso.', 'success');
        this.changeDetectorRef.detectChanges();
      },
      error: (erro) => {
        console.error('Erro ao excluir venda:', erro);
        this.erro = 'Não foi possível excluir a venda. Tente novamente.';
        this.mostrarMensagem(this.erro, 'danger');
        this.changeDetectorRef.detectChanges();
      },
    });
  }

  private async mostrarMensagem(message: string, color: 'success' | 'danger'): Promise<void> {
    const toast = await this.toastController.create({
      message,
      color,
      duration: 2500,
      position: 'top',
    });

    await toast.present();
  }

}
