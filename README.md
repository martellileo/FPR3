# 📱 FPR3 — Ferramentas de Programação 3

![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Ionic](https://img.shields.io/badge/Ionic-3880FF?style=flat-square&logo=ionic&logoColor=white)
![Angular](https://img.shields.io/badge/Angular-DD0031?style=flat-square&logo=angular&logoColor=white)
![NestJS](https://img.shields.io/badge/NestJS-E0234E?style=flat-square&logo=nestjs&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-4479A1?style=flat-square&logo=mysql&logoColor=white)

Repositório com projetos práticos, avaliações e materiais de estudo da disciplina de **Ferramentas de Programação 3**, abrangendo desenvolvimento mobile/frontend com **Ionic + Angular + Capacitor** e criação de APIs REST no backend com **NestJS + TypeORM + MySQL**.

---

## 📂 Estrutura do Repositório

### 📱 Projetos Frontend / Mobile (Ionic + Angular)

| Pasta | Descrição |
| :--- | :--- |
| `app-aula/` | Projeto inicial de introdução ao Ionic e Angular. |
| `app-components/` | Exemplos práticos utilizando componentes nativos do Ionic. |
| `app-truco/` | Aplicativo em Ionic/Angular para placar e partidas de truco. |
| `app-componentes-api/` | App Ionic/Angular com consumo de API REST (`db.json`) e projeto Android via Capacitor (`android/`). |
| `api-angular-9/` | App Ionic/Angular com serviço de usuários (`users.service.ts`) integrado a `db.json` (JSON Server). |
| `app-login/` | Aplicação Ionic/Angular com fluxo de autenticação, `auth-guard` e interceptors HTTP. |
| `exercicio-vendas/` | App Ionic/Angular de controle de vendas integrado a `db.json`. |
| `p1/` | Projeto da Avaliação P1 em Ionic/Angular com dados simulados em `db.json`. |
| `p2/` | Aplicação frontend da Avaliação P2 em Ionic/Angular com Capacitor. |

### ⚙️ Projetos Backend / APIs REST (NestJS + TypeScript)

| Pasta | Descrição |
| :--- | :--- |
| `api-nest/` | Projeto inicial de API REST em NestJS com testes em Jest. |
| `backend/` | Servidor NestJS desenvolvido para integração com o projeto da P2. |
| `livraria-api/` | API REST de livraria e CRUD de usuários com NestJS, TypeORM, `class-validator` e MySQL. |
| `bar-api/` | API REST em NestJS com coleção de requisições em `requests/`, `.env.example` e testes com Vitest. |
| `p3/` | API REST de Controle de Equipamentos (Avaliação Prática P3) em NestJS com `requests/` e testes em Vitest. |

### 📚 Materiais de Estudo e Provas

- `resumo-prova-angular-ionic.md` — Resumo de conceitos e comandos de Angular e Ionic.
- `colinha-p3-nestjs-typeorm-ionic.md` — Guia rápido de referência para NestJS, TypeORM e Ionic.
- `colinha-p3-impressao.html` — Versão HTML formatada para impressão do guia de estudo.
- `NestJS, TypeORM e MySQL - NestJS_TypeORM_e_MySQL.pdf` — Material de apoio sobre integração com banco de dados.
- `Avaliação Prática_ API REST de Controle de Equipamentos - ...pdf` — Enunciado da avaliação prática P3.

---

## 🛠️ Tecnologias Utilizadas

- **Frontend / Mobile:** Ionic, Angular, Capacitor, TypeScript, HTML, SCSS
- **Backend:** NestJS, Node.js, TypeScript, TypeORM, `class-validator`
- **Banco de Dados & Mock API:** MySQL, JSON Server (`db.json`)
- **Testes:** Jest, Vitest, Karma, Playwright

---

## 🚀 Como Executar

Cada subpasta possui seu próprio `package.json` independente. Entre na pasta do projeto desejado e instale as dependências:

```bash
cd <nome-da-pasta>
npm install
```

### Projetos Ionic / Angular

```bash
npm start
# ou
npx ionic serve
```

> Caso o projeto utilize `db.json`, inicie também o servidor mock (ex.: `npx json-server --watch db.json`).

### Projetos NestJS (APIs)

1. Configure as variáveis de ambiente caso exista um arquivo `.env.example` na pasta (ex.: `bar-api/`).
2. Execute o servidor em modo de desenvolvimento:

```bash
npm run start:dev
```

3. Para rodar os testes (quando configurados):

```bash
npm test
```
