import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Chamado } from './chamado.entity';

@Injectable()
export class ChamadosSeed implements OnModuleInit {
  constructor(@InjectRepository(Chamado) private readonly repo: Repository<Chamado>) {}

  async onModuleInit() {
    if (await this.repo.count()) return;
    const dados = [
      ['Impressora não imprime', 'A impressora do financeiro não responde.', 'Ana Souza', 'MEDIA', 'ABERTO'],
      ['Sem acesso à internet', 'A sala 3 está sem rede desde cedo.', 'Bruno Lima', 'ALTA', 'EM_ANDAMENTO'],
      ['Instalar editor de texto', 'Preciso do editor no notebook novo.', 'Carla Dias', 'BAIXA', 'FECHADO'],
      ['Senha do e-mail expirada', 'Não consigo entrar no e-mail.', 'Diego Alves', 'ALTA', 'ABERTO'],
      ['Monitor piscando', 'O monitor apaga a cada poucos minutos.', 'Elisa Rocha', 'MEDIA', 'ABERTO'],
    ];
    await this.repo.save(
      dados.map(([titulo, descricao, solicitante, prioridade, status]) => ({
        titulo, descricao, solicitante, prioridade, status,
      })),
    );
  }
}
