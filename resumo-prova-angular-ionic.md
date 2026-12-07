# Resumo de consulta: Angular + Ionic

Material baseado em `api-angular-9` e `exercicio-vendas`.

## 1. Estrutura essencial

- `src/app/*/*.page.ts`: lógica da tela.
- `src/app/*/*.page.html`: template Ionic/Angular.
- `src/app/services` ou `src/app/api`: acesso à API.
- `src/app/models` ou `src/app/modelos`: interfaces dos dados.
- `src/environments/environment.ts`: configuração de desenvolvimento.
- `src/environments/environment.prod.ts`: configuração de produção.
- `src/app/app.routes.ts`: rotas e parâmetros.

Em componentes standalone, os componentes Ionic usados no HTML precisam aparecer em `imports` do `@Component`.

## 2. Environment e URL da API

```ts
// src/environments/environment.ts
export const environment = {
  production: false,
  api: 'http://localhost:3000',
};
```

O service monta a URL final:

```ts
private urlBase = environment.api + '/users';
// http://localhost:3000/users
```

Diferença observada:

- `api-angular-9`: produção está com `api: ''`.
- `exercicio-vendas`: produção continua com `api: 'http://localhost:3000'`.

`environment.ts` é substituído pelo arquivo de produção durante o build conforme o `angular.json`.

## 3. Models

### Usuário: `api-angular-9`

```ts
export interface User {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  avatar: string;
}
```

Resposta paginada, quando a API usa paginação:

```ts
export interface UserResponse {
  page: number;
  per_page: number;
  total: number;
  total_pages: number;
  data: User[];
}
```

### Venda: `exercicio-vendas`

```ts
export interface Venda {
  id: number;
  cliente: string;
  data: string;
  itens: ItemVenda[];
}

export interface ItemVenda {
  id: number;
  produto: string;
  quantidade: number;
  valorUnitario: number;
}
```

A venda tem uma lista de itens. O subtotal de um item é `quantidade * valorUnitario`.

## 4. Services com HttpClient

Padrão usado nos dois projetos:

```ts
@Injectable({ providedIn: 'root' })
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
```

### CRUD de usuários

Em `api-angular-9/src/app/api/users.service.ts`, as rotas estão concentradas em um único service:

```ts
import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { User } from '../modelos/user.modelo';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class UsersService {
  private httpClient = inject(HttpClient);
  private urlBase = environment.api + '/users';

  public obterTodos() {
    return this.httpClient.get<User[]>(this.urlBase);
  }

  public obterPeloId(id: string) {
    return this.httpClient.get<User>(`${this.urlBase}/${id}`);
  }

  public obterPeloNome(nome: string) {
    return this.httpClient.get<User[]>(
      `${this.urlBase}?first_name:contains=${nome}`,
    );
  }

  public cadastrar(user: User) {
    return this.httpClient.post(this.urlBase, user);
  }

  public remover(id: string) {
    return this.httpClient.delete(`${this.urlBase}/${id}`);
  }

  public alterar(user: User) {
    return this.httpClient.put<User>(`${this.urlBase}/${user.id}`, user);
  }
}
```

Mapa rápido das chamadas:

| Método | HTTP | URL | Corpo |
|---|---|---|---|
| `obterTodos()` | `GET` | `/users` | não |
| `obterPeloId(id)` | `GET` | `/users/:id` | não |
| `obterPeloNome(nome)` | `GET` | `/users?first_name:contains=nome` | não |
| `cadastrar(user)` | `POST` | `/users` | `user` |
| `remover(id)` | `DELETE` | `/users/:id` | não |
| `alterar(user)` | `PUT` | `/users/:id` | `user` |

Exemplos das URLs finais com `api = 'http://localhost:3000'`:

```ts
GET    http://localhost:3000/users
GET    http://localhost:3000/users/3
GET    http://localhost:3000/users?first_name:contains=ana
POST   http://localhost:3000/users
PUT    http://localhost:3000/users/3
DELETE http://localhost:3000/users/3
```

As chamadas retornam `Observable` e são executadas com `subscribe`:

```ts
this.service.listar().subscribe({
  next: (dados) => this.vendas = dados,
  error: (erro) => console.error(erro),
});
```

O tipo genérico indica o formato esperado da resposta:

```ts
this.httpClient.get<User[]>(url); // Observable<User[]>
this.httpClient.get<User>(url);   // Observable<User>
this.httpClient.delete<void>(url); // Observable<void>
```

O bootstrap real do `api-angular-9` configura Ionic e as rotas:

```ts
// src/main.ts
bootstrapApplication(AppComponent, {
  providers: [
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
    provideIonicAngular(),
    provideRouter(routes),
  ],
});
```

Em uma aplicação standalone que ainda não tenha o provider configurado por outro
arquivo, o `HttpClient` normalmente é adicionado com `provideHttpClient()` nos
`providers` do bootstrap.

## 5. Página de listagem: usuários

Arquivo principal: `api-angular-9/src/app/home/home.page.ts`.

- `inject(UsersService)`: obtém o service sem construtor.
- `signal<User[]>([])`: estado reativo da lista.
- No HTML, o signal é lido com `users()`.
- `ionViewDidEnter()`: recarrega os usuários sempre que a página entra/volta para a tela.
- `obterUsuarios()`: chama `obterTodos()` e atualiza o signal.
- `navegarId(id)`: vai para `/usuario-alter/:id`.
- `handleInput($event)`: lê o valor do `ion-searchbar`, baixa os usuários e filtra por nome ou id.

```ts
protected users = signal<User[]>([]);

ionViewDidEnter() {
  this.obterUsuarios();
}

private obterUsuarios() {
  this.usersService.obterTodos().subscribe({
    next: (resposta: User[]) => this.users.set(resposta),
    error: (erro) => console.error(erro),
  });
}
```

No HTML:

```html
<ion-searchbar
  [debounce]="1000"
  (ionInput)="handleInput($event)">
</ion-searchbar>

@for (item of users(); track item.id) {
  <ion-item>
    <ion-label>{{ item.first_name }} {{ item.last_name }}</ion-label>
    <ion-button (click)="navegarId(item.id)">Alterar</ion-button>
    <ion-button color="danger" (click)="alertOpen(item.id)">
      Remover
    </ion-button>
  </ion-item>
} @empty {
  <p>Usuário não encontrado</p>
}
```

## 6. Cadastro e alteração com formulário reativo

### Cadastro

Arquivo: `api-angular-9/src/app/usuario-cadastro/usuario-cadastro.page.ts`.

```ts
private formBuilder = inject(NonNullableFormBuilder);

protected form = this.formBuilder.group({
  first_name: ['', [Validators.required, Validators.minLength(3)]],
  last_name: [''],
  email: [''],
  id: [0],
  avatar: [],
});
```

Fluxo de `cadastrar()`:

1. Verifica `this.form.valid`.
2. Obtém os dados com `this.form.getRawValue()`.
3. Chama `usersService.cadastrar(user)`.
4. Em sucesso, navega para `/home`.
5. Se inválido, não chama a API.

Implementação completa do envio:

```ts
protected cadastrar() {
  if (this.form.valid) {
    const user: User = this.form.getRawValue();

    this.usersService.cadastrar(user).subscribe({
      next: () => this.router.navigate(['/home']),
      error: (erro) => console.error(erro),
    });
  } else {
    console.log('Formulário inválido.');
  }
}
```

### Alteração

Arquivo: `api-angular-9/src/app/usuario-alter/usuario-alter.page.ts`.

- Lê o parâmetro com `ActivatedRoute`:

```ts
const id = this.route.snapshot.paramMap.get('id');
```

- Busca o usuário pelo id.
- Preenche o formulário:

```ts
this.form.setValue(this.user);
```

- Envia a alteração com `usersService.alterar(user)`.
- Após sucesso, volta para `/home`.

Implementação resumida da alteração:

```ts
protected alterar() {
  if (this.form.valid) {
    const user: User = this.form.getRawValue();

    this.usersService.alterar(user).subscribe({
      next: () => this.router.navigate(['/home']),
      error: (erro) => console.error('Erro ao atualizar usuário:', erro),
    });
  }
}
```

Carregamento pelo parâmetro da rota:

```ts
private obterPorId(id: string) {
  this.usersService.obterPeloId(id).subscribe({
    next: (user) => {
      this.form.setValue(user);
    },
    error: (erro) => console.error(erro),
  });
}
```

## 7. Rotas e navegação

Arquivo: `api-angular-9/src/app/app.routes.ts`.

```ts
{
  path: 'usuario-alter/:id',
  loadComponent: () =>
    import('./usuario-alter/usuario-alter.page')
      .then((m) => m.UsuarioAlterPage),
}
```

Navegação pelo TypeScript:

```ts
this.router.navigate(['/usuario-alter', id]);
```

Navegação pelo HTML:

```html
<ion-button routerLink="/usuario-cadastro">Cadastrar</ion-button>
```

`/:id` é um parâmetro de rota. O valor é recuperado com `ActivatedRoute`.

## 8. Página de vendas

Arquivo: `exercicio-vendas/src/app/home/home.page.ts`.

Fluxo principal:

```ts
ngOnInit(): void {
  this.carregarVendas();
}

carregarVendas(): void {
  this.erro = '';
  this.vendaService.listar().subscribe({
    next: (vendas) => {
      this.vendas = vendas;
      this.vendaSelecionadaId = vendas[0]?.id ?? null;
    },
    error: () => {
      this.erro = 'Não foi possível carregar as vendas.';
      this.mostrarMensagem(this.erro, 'danger');
    },
  });
}
```

Venda selecionada:

```ts
get vendaSelecionada(): Venda | undefined {
  return this.vendas.find(
    (venda) => String(venda.id) === String(this.vendaSelecionadaId),
  );
}
```

Total da venda:

```ts
get valorTotal(): number {
  return this.vendaSelecionada?.itens.reduce(
    (total, item) => total + item.quantidade * item.valorUnitario,
    0,
  ) ?? 0;
}
```

O `ion-select` altera a venda escolhida:

```html
<ion-select
  [value]="vendaSelecionadaId"
  (ionChange)="selecionarVenda($event.detail.value)">
</ion-select>
```

No HTML, o pipe de moeda é usado assim:

```html
{{ item.valorUnitario | currency:'BRL' }}
{{ valorTotal | currency:'BRL' }}
```

## 9. Mensagens na tela: `ion-handler`

### Alert de confirmação

O `handler` fica dentro do botão do alerta. Ele é executado quando o usuário confirma:

```ts
async alertOpen(id: number | string): Promise<void> {
  const alerta = await this.alertController.create({
    header: 'Confirmar exclusão',
    message: `Deseja realmente excluir a venda #${id}?`,
    buttons: [
      { text: 'Cancelar', role: 'cancel' },
      {
        text: 'Sim',
        role: 'destructive',
        handler: () => this.remover(id),
      },
    ],
  });

  await alerta.present();
}
```

Pontos para lembrar:

- `AlertController.create(...)` cria o alerta.
- `buttons` define as ações.
- `role: 'cancel'` fecha sem excluir.
- `handler` executa a ação do botão.
- `present()` mostra o alerta.

Em `api-angular-9`, o botão `Sim` chama `remover(id)`, que exclui e recarrega a lista. A aplicação não usa `ToastController` nessa tela.

### Toast de sucesso ou erro

Em `exercicio-vendas`, mensagens rápidas usam `ToastController`:

```ts
private async mostrarMensagem(
  message: string,
  color: 'success' | 'danger',
): Promise<void> {
  const toast = await this.toastController.create({
    message,
    color,
    duration: 2500,
    position: 'top',
  });

  await toast.present();
}
```

Uso após excluir:

```ts
next: () => {
  this.vendas = this.vendas.filter((item) => item.id !== venda.id);
  this.vendaSelecionadaId = this.vendas[0]?.id ?? null;
  this.mostrarMensagem('Venda excluída com sucesso.', 'success');
}
```

Uso em erro:

```ts
error: () => {
  this.erro = 'Não foi possível excluir a venda.';
  this.mostrarMensagem(this.erro, 'danger');
}
```

Diferença prática:

- `AlertController`: interação/bloqueio e confirmação do usuário.
- `ToastController`: aviso temporário de sucesso ou erro.
- `ion-note`: mensagem persistente dentro do conteúdo da página.

## 10. Exclusão de venda: fluxo completo

1. Usuário clica em `Excluir`.
2. HTML chama `alertOpen(venda.id)`.
3. O `handler` do botão `Sim` chama `remover(id)`.
4. A página localiza a venda no array.
5. `VendaService.excluir(id)` executa `DELETE /vendas/:id`.
6. Em sucesso, remove do array e seleciona a primeira venda restante.
7. Mostra toast verde.
8. Em erro, define `erro` e mostra toast vermelho.

## 11. Checklist rápido para a prova

- API: `environment.api + '/recurso'`.
- Leitura: `httpClient.get<T>(url)`.
- Criação: `post(url, objeto)`.
- Alteração: `put(url + '/' + id, objeto)`.
- Exclusão: `delete(url + '/' + id)`.
- Resultado HTTP: `subscribe({ next, error })`.
- Formulário: `FormBuilder`, `Validators`, `form.valid`, `getRawValue()`.
- Rota com id: `path: 'rota/:id'` e `snapshot.paramMap.get('id')`.
- Navegação: `router.navigate([...])` ou `routerLink`.
- Signal: grava com `set(...)` e lê com `signal()`.
- Confirmação: `AlertController` + botão com `handler`.
- Mensagem rápida: `ToastController` + `present()`.
- Lista Angular moderna: `@for`; condicional: `@if` e `@else`.
- Valores monetários: `currency:'BRL'`.

## 12. Código completo das páginas principais

Os trechos abaixo refletem os arquivos atuais dos dois projetos. Os caminhos
indicam onde cada código fica no projeto original.

### 12.1 `api-angular-9`

#### `src/app/home/home.page.html`

```html
<ion-header [translucent]="true">
  <ion-toolbar>
    <ion-title> Listagem de usuário </ion-title>
    <ion-buttons slot="secondary">
      <ion-button routerLink="/usuario-cadastro">
        <ion-icon slot="icon-only" name="person-circle"></ion-icon>
      </ion-button>
    </ion-buttons>
  </ion-toolbar>
</ion-header>

<ion-content [fullscreen]="true">
  <ion-searchbar [debounce]="1000" (ionInput)="handleInput($event)"></ion-searchbar>

  <ion-list>
    @for(item of users(); track item.id) {
      <ion-item>
        <ion-label>{{ item.first_name }} {{ item.last_name}}</ion-label>
        <ion-button (click)="navegarId(item.id)">Alterar</ion-button>
        <ion-button color="danger" (click)="alertOpen(item.id)">Remover</ion-button>
      </ion-item>
    } @empty {
      <p>Usuário não encontrado</p>
    }
  </ion-list>
</ion-content>
```

#### `src/app/home/home.page.ts`

```ts
import { Component, inject, signal } from '@angular/core';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButtons,
  IonIcon,
  IonSearchbar,
  IonAlert,
  AlertController,
} from '@ionic/angular';
import { UsersService } from '../api/users.service';
import { User } from '../modelos/user.modelo';
import { IonButton, IonList, IonItem, IonLabel } from '@ionic/angular';
import { Router, RouterLink } from '@angular/router';
import { addIcons } from 'ionicons';
import { personCircle } from 'ionicons/icons';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  imports: [
    IonAlert,
    IonSearchbar,
    IonButtons,
    IonIcon,
    IonLabel,
    IonButton,
    IonItem,
    IonList,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    RouterLink,
  ],
})
export class HomePage {
  private usersService = inject(UsersService);
  protected users = signal<User[]>([]);
  protected router = inject(Router);
  protected alertController = inject(AlertController);

  constructor() {
    addIcons({ personCircle });
  }

  protected async alertOpen(id: any) {
    const alert = this.alertController.create({
      header: 'Confirmar Exclusão',
      message: 'Deseja realmente excluir o usuário?',
      buttons: [
        {
          text: 'Sim',
          role: 'Confirmar',
          handler: () => {
            this.remover(id);
          },
        },
      ],
    });
    (await alert).present();
  }

  ionViewDidEnter() {
    this.obterUsuarios();
  }

  private obterUsuarios() {
    this.usersService.obterTodos().subscribe({
      next: (resposta: User[]) => {
        console.log(resposta);
        this.users.set(resposta);
      },
      error: (erro) => console.error(erro),
    });
  }

  protected remover(id: any) {
    this.usersService.remover(id).subscribe({
      next: () => this.obterUsuarios(),
      error: (erro) => console.error(erro),
    });
  }

  protected navegarId(id: any) {
    this.router.navigate(['/usuario-alter', id]);
  }

  protected handleInput(event: Event) {
    const target = event.target as HTMLIonSearchbarElement;
    const query = target.value?.toLowerCase() || '';

    if (!query) {
      this.obterUsuarios();
      return;
    }

    this.usersService.obterTodos().subscribe({
      next: (users: User[]) => {
        const filtrados = users.filter((user) =>
          user.first_name.toLowerCase().includes(query) ||
          user.last_name.toLowerCase().includes(query) ||
          user.id.toString().includes(query),
        );
        this.users.set(filtrados);
      },
      error: (erro) => console.error(erro),
    });
  }
}
```

#### `src/app/usuario-cadastro/usuario-cadastro.page.html`

```html
<ion-header [translucent]="true">
  <ion-toolbar>
    <ion-title>Cadastro Usuário</ion-title>
  </ion-toolbar>
</ion-header>

<ion-content [fullscreen]="true">
  <form [formGroup]="form">
    <ion-list>
      <ion-item>
        <ion-input
          label="Primeiro Nome"
          labelPlacement="stacked"
          formControlName="first_name" />
      </ion-item>

      <ion-item>
        <ion-input
          label="Último Nome"
          labelPlacement="stacked"
          formControlName="last_name" />
      </ion-item>

      <ion-item>
        <ion-input
          label="E-mail"
          labelPlacement="stacked"
          formControlName="email" />
      </ion-item>

      <ion-button color="danger" routerLink="/home">Cancelar</ion-button>
      <ion-button (click)="cadastrar()">Salvar</ion-button>
    </ion-list>
  </form>
</ion-content>
```

#### `src/app/usuario-cadastro/usuario-cadastro.page.ts`

```ts
import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormsModule,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonList,
  IonItem,
  IonInput,
  IonButton,
} from '@ionic/angular';
import { User } from '../modelos/user.modelo';
import { UsersService } from '../api/users.service';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-usuario-cadastro',
  templateUrl: './usuario-cadastro.page.html',
  styleUrls: ['./usuario-cadastro.page.scss'],
  imports: [
    ReactiveFormsModule,
    RouterLink,
    IonButton,
    IonList,
    IonInput,
    IonItem,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    CommonModule,
    FormsModule,
  ],
})
export class UsuarioCadastroPage implements OnInit {
  private usersService = inject(UsersService);
  private router = inject(Router);
  private formBuilder = inject(NonNullableFormBuilder);

  protected form = this.formBuilder.group({
    first_name: ['', [Validators.required, Validators.minLength(3)]],
    last_name: [''],
    email: [''],
    id: [0],
    avatar: [],
  });

  constructor() {}

  ngOnInit() {}

  protected cadastrar() {
    if (this.form.valid) {
      const user: User = this.form.getRawValue();

      this.usersService.cadastrar(user).subscribe({
        next: () => this.router.navigate(['/home']),
        error: (erro) => console.log(erro),
      });
    } else {
      console.log('Formulário inválido.');
    }
  }
}
```

#### `src/app/usuario-alter/usuario-alter.page.html`

```html
<ion-header [translucent]="true">
  <ion-toolbar>
    <ion-title>Alterar Usuário</ion-title>
  </ion-toolbar>
</ion-header>

<ion-content [fullscreen]="true">
  <form [formGroup]="form">
    <ion-list>
      <ion-item>
        <ion-input
          label="Primeiro Nome"
          labelPlacement="stacked"
          formControlName="first_name" />
      </ion-item>

      <ion-item>
        <ion-input
          label="Último Nome"
          labelPlacement="stacked"
          formControlName="last_name" />
      </ion-item>

      <ion-item>
        <ion-input
          label="E-mail"
          labelPlacement="stacked"
          formControlName="email" />
      </ion-item>

      <ion-button color="danger" routerLink="/home">Cancelar</ion-button>
      <ion-button (click)="alterar()">Alterar</ion-button>
    </ion-list>
  </form>
</ion-content>
```

#### `src/app/usuario-alter/usuario-alter.page.ts`

```ts
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormsModule,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonList,
  IonItem,
  IonButton,
  IonInput,
} from '@ionic/angular';
import { UsersService } from '../api/users.service';
import { User } from '../modelos/user.modelo';

@Component({
  selector: 'app-usuario-alter',
  templateUrl: './usuario-alter.page.html',
  styleUrls: ['./usuario-alter.page.scss'],
  imports: [
    IonButton,
    IonInput,
    IonItem,
    IonList,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterLink,
  ],
})
export class UsuarioAlterPage {
  private usersService = inject(UsersService);
  private route = inject(ActivatedRoute);
  private user!: User;
  private router = inject(Router);
  private formBuilder = inject(NonNullableFormBuilder);

  protected form = this.formBuilder.group({
    first_name: ['', [Validators.required, Validators.minLength(3)]],
    last_name: [''],
    email: [''],
    id: [0],
    avatar: [''],
  });

  constructor() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.obterPorId(id);
    }
  }

  protected alterar() {
    if (this.form.valid) {
      const user: User = this.form.getRawValue();

      this.usersService.alterar(user).subscribe({
        next: () => this.router.navigate(['/home']),
        error: (erro) => console.error('Erro ao atualizar usuário:', erro),
      });
    }
  }

  private obterPorId(id: string) {
    this.usersService.obterPeloId(id).subscribe({
      next: (user) => {
        this.user = user;
        this.form.setValue(this.user);
      },
      error: (erro) => console.error(erro),
    });
  }
}
```

### 12.2 `exercicio-vendas`

#### `src/app/home/home.page.html`

```html
<ion-header [translucent]="true">
  <ion-toolbar>
    <ion-title>Vendas</ion-title>
  </ion-toolbar>
</ion-header>

<ion-content [fullscreen]="true">
  <main class="page-content">
    <ion-card>
      <ion-card-header>
        <ion-card-title>Lista de vendas</ion-card-title>
      </ion-card-header>
      <ion-card-content>
        @if (erro) {
          <ion-note color="danger">{{ erro }}</ion-note>
          <ion-button expand="block" fill="outline" (click)="carregarVendas()">
            Tentar novamente
          </ion-button>
        } @else if (!vendas.length) {
          <ion-note>Nenhuma venda cadastrada.</ion-note>
        } @else {
          <ion-select
            label="Venda"
            label-placement="stacked"
            [value]="vendaSelecionadaId"
            (ionChange)="selecionarVenda($event.detail.value)"
          >
            @for (venda of vendas; track venda.id) {
              <ion-select-option [value]="venda.id">
                Venda #{{ venda.id }} - {{ venda.cliente }}
              </ion-select-option>
            }
          </ion-select>

          @if (vendaSelecionada; as venda) {
            <ion-item lines="none">
              <ion-label>
                <h2>Venda #{{ venda.id }}</h2>
                <p>Cliente: {{ venda.cliente }}</p>
                <p>Data: {{ venda.data }}</p>
              </ion-label>
              <ion-button color="danger" fill="outline" (click)="alertOpen(venda.id)">
                Excluir
              </ion-button>
            </ion-item>

            @if (!venda.itens.length) {
              <ion-note>Nenhum item cadastrado nesta venda.</ion-note>
            } @else {
              <ion-list lines="full">
                @for (item of venda.itens; track item.id) {
                  <ion-item>
                    <ion-label>
                      <h2>{{ item.produto }}</h2>
                      <p>Quantidade: {{ item.quantidade }}</p>
                      <p>Valor unitário: {{ item.valorUnitario | currency:'BRL' }}</p>
                      <p>Subtotal: {{ item.quantidade * item.valorUnitario | currency:'BRL' }}</p>
                    </ion-label>
                  </ion-item>
                }
              </ion-list>
            }

            <div class="total">
              <span>Total da venda</span>
              <strong>{{ valorTotal | currency:'BRL' }}</strong>
            </div>
          }
        }
      </ion-card-content>
    </ion-card>
  </main>
</ion-content>
```

#### `src/app/home/home.page.ts`

```ts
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
    return this.vendas.find(
      (venda) => String(venda.id) === String(this.vendaSelecionadaId),
    );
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
    this.vendaService.listar().subscribe({
      next: (vendas) => {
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
    const venda = this.vendas.find(
      (item) => String(item.id) === String(id),
    );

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

  private async mostrarMensagem(
    message: string,
    color: 'success' | 'danger',
  ): Promise<void> {
    const toast = await this.toastController.create({
      message,
      color,
      duration: 2500,
      position: 'top',
    });

    await toast.present();
  }
}
```
