import { Injectable } from '@nestjs/common';

export interface Pessoa {
  id: number,
  nome: string,
  email: string,
  cidade: string
}



@Injectable()
export class AppService {
  getHello(): string {
    return 'Hello World!';
  }

  obterTodas(): Pessoa[] {
    return this.pessoas;
  }

  obterPeloId(id: number): Pessoa | undefined {
    return this.pessoas.find((pessoa) => pessoa.id === id);
  }

  obterPeloNome(nome: string): Pessoa[] {
    return this.pessoas.filter((pessoa) =>
      pessoa.nome.toLowerCase().includes(nome.toLowerCase()),
    );
  }

  excluir(id: number): boolean {
    const indice = this.pessoas.findIndex((pessoa) => pessoa.id === id);
    if (indice === -1) {
      return false;
    }
    this.pessoas.splice(indice, 1);
    return true;
  }

  adicionar(pessoa: Pessoa): Pessoa {
    this.pessoas.push(pessoa);
    return pessoa;
  }


  private pessoas: Pessoa[] = [

    {
      "nome": "Ana Clara Silva",
      "id": 1001,
      "email": "ana.silva@exemplo.com.br",
      "cidade": "São Paulo"
    },
    {
      "nome": "Bruno Henrique Oliveira",
      "id": 1002,
      "email": "bruno.oliveira@exemplo.com.br",
      "cidade": "Rio de Janeiro"
    },
    {
      "nome": "Camila Rodrigues Santos",
      "id": 1003,
      "email": "camila.santos@exemplo.com.br",
      "cidade": "Belo Horizonte"
    },
    {
      "nome": "Daniel Costa Pereira",
      "id": 1004,
      "email": "daniel.pereira@exemplo.com.br",
      "cidade": "Curitiba"
    },
    {
      "nome": "Eduarda Martins Souza",
      "id": 1005,
      "email": "eduarda.souza@exemplo.com.br",
      "cidade": "Porto Alegre"
    },
    {
      "nome": "Felipe Almeida Lima",
      "id": 1006,
      "email": "felipe.lima@exemplo.com.br",
      "cidade": "Salvador"
    },
    {
      "nome": "Gabriela Ferreira Gomes",
      "id": 1007,
      "email": "gabriela.gomes@exemplo.com.br",
      "cidade": "Brasília"
    },
    {
      "nome": "Lucas Ribeiro Carvalho",
      "id": 1008,
      "email": "lucas.carvalho@exemplo.com.br",
      "cidade": "Recife"
    },
    {
      "nome": "Mariana Dias Rocha",
      "id": 1009,
      "email": "mariana.rocha@exemplo.com.br",
      "cidade": "Fortaleza"
    },
    {
      "nome": "Rafael Barbosa Nunes",
      "id": 1010,
      "email": "rafael.nunes@exemplo.com.br",
      "cidade": "Florianópolis"
    }
  ]
}
