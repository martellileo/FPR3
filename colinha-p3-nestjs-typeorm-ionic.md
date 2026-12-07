# Manual Completo de Consulta (Colinha P3) — Ferramentas de Programação 3
**Conteúdo Completo:** NestJS • TypeORM (CRUD, Filtros, Paginação, Soft Delete e Relacionamentos) • MySQL • Auth/JWT (Backend e Frontend) • TypeScript • Ionic + Angular Standalone

> **ATENÇÃO NA PROVA:** O framework de backend estudado é **NestJS** (`@nestjs/...`), e **não** Next.js!

---

## 0. Roteiro Rápido "Passo a Passo na Prova" (Anti-Branco)

### Se a questão pedir uma API CRUD no NestJS + TypeORM + MySQL:
1. **Banco MySQL:** `CREATE DATABASE db_prova;` no MySQL.
2. **Criar/Configurar `.env`:** `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASS`, `DB_NAME`.
3. **`app.module.ts`:** `ConfigModule.forRoot({ isGlobal: true })` + `TypeOrmModule.forRootAsync({...})` com `autoLoadEntities: true` e `synchronize: true`.
4. **`main.ts`:** `app.enableCors()` + `app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }))`.
5. **Gerar recurso:** `nest g resource produtos --no-spec` (escolher *REST API* e *Yes* para CRUD).
6. **Entity (`produto.entity.ts`):** `@Entity('produtos')`, `@PrimaryGeneratedColumn()`, `@Column(...)` (lembrar do `transformer` se tiver `decimal`!).
7. **Registrar no Módulo (`produtos.module.ts`):** `imports: [TypeOrmModule.forFeature([Produto])]` (**NUNCA ESQUECER!**).
8. **DTOs (`create-produto.dto.ts` / `update-produto.dto.ts`):** Decorators do `class-validator` + `PartialType(CreateProdutoDto)`.
9. **Service + Controller:** Injetar `@InjectRepository(Produto)`, implementar `create`, `findAll`, `findOne`, `update` (`preload`), `remove`/`softRemove`, usar `ParseIntPipe` nas rotas `:id` e testar no arquivo `.http`!

### Se a questão pedir App Ionic + Angular consumindo a API:
1. **`environment.ts`:** `api: 'http://localhost:3000'`.
2. **`main.ts`:** Adicionar `provideHttpClient()` (ou `provideHttpClient(withInterceptors([authInterceptor]))`).
3. **Model (`interfaces`):** Criar `export interface Produto { id: number; ... }`.
4. **Service (`inject(HttpClient)`):** Métodos `get`, `post`, `patch`/`put`, `delete` retornando `Observable`.
5. **Páginas Standalone:** Importar componentes Ionic (`IonInput`, `IonButton`, `IonList`, `IonItem`, `IonSelect`, etc.), `ReactiveFormsModule`, `RouterLink`, `CurrencyPipe` no `imports: [...]` do `@Component`!
6. **Lógica:** Usar `signal<Produto[]>([])` + `ionViewDidEnter()` na listagem e `NonNullableFormBuilder` + `Validators` + `ActivatedRoute` no cadastro/edição.

---

## 1. Arquitetura, Conceitos e CLI do NestJS

**Fluxo completo de uma requisição:**
`Cliente (HTTP/JSON)` → `CORS` → `Guards (Auth/Roles)` → `Pipes (ValidationPipe / ParseIntPipe)` → `Controller` → `Service` → `Repository<Entity>` → `MySQL`

| Conceito | Decorator / Classe | O que faz | Arquivo |
|---|---|---|---|
| **Module** | `@Module({ imports, controllers, providers, exports })` | Organiza e conecta um módulo/recurso da aplicação | `livros.module.ts` |
| **Controller** | `@Controller('livros')` | Define rotas HTTP, lê parâmetros/body e devolve status/JSON | `livros.controller.ts` |
| **Service** | `@Injectable()` | Contém regras de negócio, exceções HTTP e acessa o `Repository` | `livros.service.ts` |
| **Entity** | `@Entity('livros')` | Classe que mapeia a estrutura da tabela do MySQL | `livro.entity.ts` |
| **DTO** | `class` + `class-validator` | Contrato dos dados de entrada (`POST`/`PATCH`) com regras de validação | `create-livro.dto.ts` |
| **Repository** | `Repository<Livro>` | Objeto do TypeORM que executa SQL (`SELECT`, `INSERT`, `UPDATE`, `DELETE`) | Injetado no Service |
| **Pipe** | `ValidationPipe`, `ParseIntPipe` | Transforma e valida dados **antes** do método do controller rodar | `main.ts` / `@Param` |
| **Guard** | `CanActivate` (`@UseGuards`) | Decide se a requisição pode acessar a rota (401/403) | `auth.guard.ts` |

### Comandos Essenciais: Criar, Rodar, Instalar e Gerar no NestJS
```bash
# 1. Instalar a CLI do NestJS globalmente (se ainda não tiver na máquina)
npm i -g @nestjs/cli

# 2. Criar um novo projeto (quando perguntar o gerenciador, escolher npm)
nest new livraria-api
cd livraria-api

# 3. Rodar o projeto
npm run start:dev   # Modo desenvolvimento (watch / reinicia ao salvar) -> http://localhost:3000
npm run start       # Roda uma vez sem watch
npm run build       # Compila TypeScript para JavaScript na pasta dist/
npm run start:prod  # Roda o código compilado (node dist/main)
npm test            # Executa os testes unitários (Jest)
# Dica: use Ctrl + C no terminal para parar o servidor!

# 4. Instalar dependências de Banco (TypeORM + MySQL), .env e Validação
npm install @nestjs/typeorm typeorm mysql2 @nestjs/config class-validator class-transformer @nestjs/mapped-types
# (Se a prova pedir autenticação JWT, instalar também: npm install @nestjs/jwt)

# 5. ATALHO DE PROVA: gera module, controller, service, entity e DTOs prontos!
nest g resource livros --no-spec   # Escolher: REST API -> Yes (CRUD entry points)

# 6. Ou comandos individuais (peça por peça):
nest g module livros
nest g controller livros --no-spec
nest g service livros --no-spec
nest g class livros/entities/livro.entity --no-spec --flat
nest g class livros/dto/create-livro.dto --no-spec --flat
nest g class livros/dto/update-livro.dto --no-spec --flat
nest g guard auth/auth --no-spec --flat
```
- `--no-spec`: não cria arquivo de teste `.spec.ts` | `--flat`: não cria subpasta extra para a classe. | `g` = `generate`.

---

## 2. Configuração Completa (`.env`, `app.module.ts`, `recurso.module.ts`, `main.ts`)

### `.env` (na raiz do projeto — deve estar no `.gitignore`)
```env
PORT=3000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASS=ifsp
DB_NAME=db_livraria
```

### `src/app.module.ts`
```ts
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LivrosModule } from './livros/livros.module';

@Module({
  imports: [
    // 1. Torna o ConfigService disponível no projeto inteiro sem reimportar
    ConfigModule.forRoot({ isGlobal: true }),

    // 2. forRootAsync garante que o .env já foi lido ANTES de abrir conexão com o MySQL
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'mysql',
        host: config.get<string>('DB_HOST'),
        port: Number(config.get<string>('DB_PORT')),
        username: config.get<string>('DB_USER'),
        password: config.get<string>('DB_PASS'),
        database: config.get<string>('DB_NAME'),
        autoLoadEntities: true, // Carrega automaticamente entidades passadas em forFeature()
        synchronize: true,      // Cria/altera tabelas sozinho (ÓTIMO EM DEV, PERIGOSO EM PRODUÇÃO!)
        extra: { allowPublicKeyRetrieval: true }, // Evita erro de chave pública no MySQL 8.4 local
      }),
    }),
    LivrosModule,
  ],
})
export class AppModule {}
```

### `src/livros/livros.module.ts`
```ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Livro } from './entities/livro.entity';
import { LivrosController } from './livros.controller';
import { LivrosService } from './livros.service';

@Module({
  imports: [TypeOrmModule.forFeature([Livro])], // OBRIGATÓRIO p/ @InjectRepository(Livro) funcionar!
  controllers: [LivrosController],
  providers: [LivrosService],
  exports: [LivrosService], // Opcional: adicione se OUTRO módulo precisar injetar LivrosService
})
export class LivrosModule {}
```

### `src/main.ts`
```ts
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Libera acesso para o frontend Ionic (8100) ou Angular (4200)
  app.enableCors(); // ou app.enableCors({ origin: ['http://localhost:8100', 'http://localhost:4200'] });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,            // Remove silenciosamente campos que não têm decorator no DTO
      forbidNonWhitelisted: true, // Rejeita com 400 Bad Request se vier campo não declarado (depende de whitelist: true)
      transform: true,            // Transforma o JSON em instância da classe DTO e converte tipos básicos
    }),
  );

  await app.listen(process.env.PORT ?? 3000);
}
void bootstrap();
```

### Por que cada opção do `ValidationPipe` importa? (Cai muito em prova teórica!)
- **`whitelist: true`**: Evita **Mass Assignment** (atribuição em massa). Sem ela, um cliente malicioso pode enviar `{ "id": 100, "criadoEm": "1999-01-01", "role": "admin" }` no JSON; o `repo.save()` enxerga o `id: 100` e **insere com ID forçado ou sobrescreve (`UPDATE`) o registro 100 existente**!
- **`forbidNonWhitelisted: true`**: Só funciona junto com `whitelist: true`. Em vez de apagar o campo extra em silêncio (o que esconderia erros de digitação como `"preço"` em vez de `"preco"`), responde `400 Bad Request` (`"property preço should not exist"`).
- **`transform: true`**: Faz `@Body() dto: CreateLivroDto` ser uma instância real de `CreateLivroDto` (e não um `Object` comum).

---

## 3. Entities e Relacionamentos no TypeORM + MySQL

### 3.1 Todas as Opções de Colunas

#### `src/livros/entities/livro.entity.ts`
```ts
import {
  Column, CreateDateColumn, DeleteDateColumn,
  Entity, PrimaryGeneratedColumn, UpdateDateColumn,
} from 'typeorm';

@Entity('livros') // Nome da tabela no MySQL
export class Livro {
  @PrimaryGeneratedColumn() // INT AUTO_INCREMENT PRIMARY KEY (ou 'uuid' p/ string UUID)
  id: number;

  @Column({ length: 150 }) // VARCHAR(150) NOT NULL
  titulo: string;

  @Column({ length: 100 })
  autor: string;

  @Column({ length: 20, unique: true, nullable: true }) // UNIQUE NULL
  isbn: string | null;

  @Column({ length: 80, nullable: true }) // VARCHAR(80) NULL
  editora: string | null;

  @Column({ name: 'ano_publicacao', type: 'int', nullable: true }) // Coluna snake_case no MySQL
  anoPublicacao: number | null;

  @Column({ type: 'boolean', default: true }) // TINYINT(1) DEFAULT 1
  ativo: boolean;

  @Column({ type: 'text', nullable: true }) // TEXT NULL (textos longos sem limite de 255)
  sinopse: string | null;

  @Column({
    type: 'decimal',
    precision: 10, // Total de dígitos (ex: até 99999999.99)
    scale: 2,      // Casas decimais
    default: 0,
    // PEGADINHA CLÁSSICA: O driver mysql2 devolve DECIMAL como string ("89.90") para não perder precisão.
    // O transformer converte automaticamente string -> number ao ler, e mantém number ao gravar!
    transformer: {
      to: (value: number) => value,
      from: (value: string | null) => (value === null ? 0 : parseFloat(value)),
    },
  })
  preco: number;

  @CreateDateColumn({ name: 'criado_em' }) // Preenchido sozinho no INSERT
  criadoEm: Date;

  @UpdateDateColumn({ name: 'atualizado_em' }) // Atualizado sozinho a cada UPDATE
  atualizadoEm: Date;

  @DeleteDateColumn({ name: 'deletado_em' }) // Preenchido pelo softRemove() (Soft Delete)
  deletadoEm: Date | null;
}
```

### 3.2 Relacionamentos (`1:N` / `N:1`) — Ex: `Categoria` (1) ↔ (N) `Livro` (ou `Venda` ↔ `ItemVenda`)
Caso o professor peça duas tabelas ligadas por Chave Estrangeira (`FOREIGN KEY`):

#### `src/categorias/entities/categoria.entity.ts` e `src/livros/entities/livro.entity.ts`
```ts
// 1. Lado "UM" (categoria.entity.ts)
@Entity('categorias')
export class Categoria {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 80, unique: true })
  nome: string;

  // Uma categoria tem vários livros (NÃO cria coluna no banco, é só navegação inversa)
  @OneToMany(() => Livro, (livro) => livro.categoria)
  livros: Livro[];
}

// 2. Lado "MUITOS" — onde fica a FOREIGN KEY no banco! (livro.entity.ts)
@Entity('livros')
export class Livro {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 150 })
  titulo: string;

  @Column({ name: 'categoria_id' }) // Expor a coluna FK facilita gravar direto pelo categoriaId do DTO!
  categoriaId: number;

  @ManyToOne(() => Categoria, (categoria) => categoria.livros, {
    eager: true,          // Carrega a categoria automaticamente nos find() (opcional)
    onDelete: 'RESTRICT', // ou 'CASCADE' (apaga filhos) / 'SET NULL' (se nullable: true)
  })
  @JoinColumn({ name: 'categoria_id' }) // Liga este relacionamento à coluna categoria_id
  categoria: Categoria;
}
```
- **No `CreateLivroDto`:** basta receber `@IsInt() categoriaId: number;`!
- **No `LivrosModule`:** `TypeOrmModule.forFeature([Livro, Categoria])` se precisar validar se a categoria existe.
- **No `Service` (se `eager` não for `true`):** `this.livrosRepository.find({ relations: ['categoria'] })`.

---

## 4. DTOs, `class-validator` e `@nestjs/mapped-types`

> **Regra de ouro:** Por que não usar a própria `Entity` no `@Body()` e por que não usar `interface`?
> 1. **Não usar `Entity`:** O cliente não pode controlar `id`, `criadoEm`, `senhaHash`, etc. Separar o DTO separa o contrato HTTP da tabela do banco.
> 2. **Não usar `interface`:** Interfaces TypeScript desaparecem quando compiladas para JavaScript. O `ValidationPipe` lê metadados dos decorators em **tempo de execução**, por isso o DTO **precisa ser `class`**.

### Tabela Completa de Decorators do `class-validator`
| Decorator | O que valida | Exemplo rejeitado (`400 Bad Request`) |
|---|---|---|
| `@IsOptional()` | Se `undefined`/`null`, ignora os demais validadores do campo | *(aceita campo ausente)* |
| `@IsNotEmpty()` | Não aceita `""`, `null` ou `undefined` | `{ "titulo": "" }` |
| `@IsString()` | Deve ser texto (`string`) | `{ "titulo": 123 }` |
| `@MaxLength(150)` / `@MinLength(3)` | Tamanho máximo / mínimo do texto | Texto com 151 ou 2 letras |
| `@IsEmail()` | Formato de e-mail válido | `{ "email": "joao@" }` |
| `@IsISBN()` | ISBN-10 ou ISBN-13 válido | `{ "isbn": "12345" }` |
| `@IsInt()` | Número inteiro (sem casas decimais) | `{ "ano": 2008.5 }` ou `"2008"` |
| `@IsNumber({ maxDecimalPlaces: 2 })` | Número (int ou float) com até 2 casas decimais | `{ "preco": 19.999 }` |
| `@Min(0)` / `@Max(2100)` | Valor numérico mínimo / máximo | `{ "preco": -5 }` |
| `@IsPositive()` | Número estritamente maior que zero (`> 0`) | `{ "quantidade": 0 }` |
| `@IsBoolean()` | Booleano `true` ou `false` | `{ "ativo": "sim" }` |
| `@IsDateString()` | Data em string ISO (`"2026-12-07"`) | `{ "data": "32/13/2026" }` |
| `@IsIn(['PENDENTE', 'PAGO'])` | Valor deve estar na lista permitida | `{ "status": "OUTRO" }` |
| `@IsArray()` / `@ArrayNotEmpty()` | Deve ser um array (e não vazio) | `{ "itens": [] }` |

### Derivando DTOs com `@nestjs/mapped-types`

#### `src/livros/dto/update-livro.dto.ts`
```ts
import { PartialType, PickType, OmitType, IntersectionType } from '@nestjs/mapped-types';

// 1. PartialType: mesmos campos e regras, mas TODOS opcionais (padrão de todo UpdateDto / PATCH)
export class UpdateLivroDto extends PartialType(CreateLivroDto) {}

// 2. PickType: pega APENAS alguns campos de outro DTO
export class AtualizarPrecoDto extends PickType(CreateLivroDto, ['preco'] as const) {}

// 3. OmitType: copia tudo, EXCETO os campos listados
export class UsuarioSemSenhaDto extends OmitType(CreateUsuarioDto, ['senha'] as const) {}
```

---

## 5. Service, Consultas Avançadas e Tratamento de Erros

### 5.1 Código Completo de Referência do Service

#### `src/livros/livros.service.ts`
```ts
import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, ILike, MoreThanOrEqual, Repository } from 'typeorm';
import { CreateLivroDto } from './dto/create-livro.dto';
import { UpdateLivroDto } from './dto/update-livro.dto';
import { Livro } from './entities/livro.entity';

@Injectable()
export class LivrosService {
  constructor(
    @InjectRepository(Livro)
    private readonly repo: Repository<Livro>,
  ) {}

  // Helper centralizado para capturar erro de UNIQUE do MySQL (código ER_DUP_ENTRY / errno 1062)
  private async salvar(livro: Livro): Promise<Livro> {
    try {
      return await this.repo.save(livro);
    } catch (erro: unknown) {
      if ((erro as { code?: string })?.code === 'ER_DUP_ENTRY') {
        throw new ConflictException('Já existe registro com este valor único (ex: ISBN/E-mail)');
      }
      throw erro;
    }
  }

  // CREATE
  create(dto: CreateLivroDto): Promise<Livro> {
    const livro = this.repo.create(dto); // Instancia em memória (NÃO vai ao banco ainda)
    return this.salvar(livro);           // Executa INSERT
  }

  // READ (com filtro opcional + paginação simples retornando array)
  findAll(autor?: string, page = 1, limit = 10): Promise<Livro[]> {
    const take = Math.max(1, limit);
    const skip = (Math.max(1, page) - 1) * take;
    return this.repo.find({
      where: autor ? { autor } : {},
      order: { id: 'ASC' },
      take,
      skip,
    });
  }

  // READ PAGINADO COM METADADOS (caso a prova peça total de registros e páginas!)
  async findAllPaginado(page = 1, limit = 10) {
    const take = Math.max(1, limit);
    const skip = (Math.max(1, page) - 1) * take;
    const [data, total] = await this.repo.findAndCount({
      order: { id: 'ASC' },
      take,
      skip,
    });
    return {
      data,
      total,
      page,
      limit: take,
      totalPages: Math.ceil(total / take),
    };
  }

  // READ UM (404 se não existir)
  async findOne(id: number): Promise<Livro> {
    const livro = await this.repo.findOneBy({ id });
    if (!livro) {
      throw new NotFoundException(`Livro com id ${id} não encontrado`);
    }
    return livro;
  }

  // UPDATE PARCIAL (preload busca no banco pelo id e mescla os campos enviados no dto)
  async update(id: number, dto: UpdateLivroDto): Promise<Livro> {
    const livro = await this.repo.preload({ id, ...dto });
    if (!livro) {
      throw new NotFoundException(`Livro com id ${id} não encontrado`);
    }
    return this.salvar(livro); // Como tem id, save() executa UPDATE
  }

  // DELETE LÓGICO (Soft Delete) vs FÍSICO
  async remove(id: number): Promise<void> {
    const livro = await this.findOne(id); // Garante 404 se não existir
    await this.repo.softRemove(livro);    // Soft delete (use this.repo.remove(livro) p/ DELETE físico)
  }
}
```

### 5.2 Operadores de Filtro (`where`) do TypeORM
Importar de `'typeorm'`: `import { ILike, Like, Between, MoreThan, LessThanOrEqual, In, IsNull, Not } from 'typeorm';`

```ts
// 1. Busca parcial por texto (LIKE '%clean%')
this.repo.find({ where: { titulo: ILike(`%${termo}%`) } });

// 2. Faixa de valores (BETWEEN 50 AND 100) e comparações (>=, <, !=, IN)
this.repo.find({
  where: {
    preco: Between(50, 100),            // ou MoreThan(50), LessThanOrEqual(100)
    anoPublicacao: Not(IsNull()),       // IS NOT NULL
    id: In([1, 2, 5]),                  // WHERE id IN (1, 2, 5)
  },
});

// 3. Condição AND vs OR no TypeORM:
// Objeto único = AND (autor = X E ano = 2020):
this.repo.find({ where: { autor: 'Fulano', anoPublicacao: 2020 } });

// Array de objetos = OR (titulo LIKE %termo% OU autor LIKE %termo%):
this.repo.find({
  where: [
    { titulo: ILike(`%${termo}%`) },
    { autor: ILike(`%${termo}%`) },
  ],
});

// 4. Incluir registros apagados por Soft Delete (se precisar):
this.repo.find({ withDeleted: true });
this.repo.restore(id); // Desfaz o soft delete (limpa deletado_em)!
```

### 5.3 Diferença entre todos os métodos do `Repository<T>`
- **`create(dto)`**: Cria objeto da classe Entity na RAM (não valida no banco nem gera SQL).
- **`save(entidade)`**: Faz `INSERT` (quando sem `id` ou `id` não existe) ou `UPDATE` (quando `id` já existe) e retorna a entidade salva.
- **`find(opcoes)` / `findBy(where)`**: Retorna array `Promise<T[]>` (se vazio, retorna `[]`, nunca `null`).
- **`findOne({ where, relations })` / `findOneBy({ id })`**: Retorna `Promise<T | null>`.
- **`findAndCount(opcoes)`**: Retorna tupla `Promise<[T[], number]>` (lista da página + contagem total).
- **`preload({ id, ...dto })`**: Faz `SELECT` pelo `id`; se achar, copia os campos do `dto` por cima; se não achar, retorna `undefined`.
- **`remove(entidade)`** vs **`delete(id)`**: `remove` recebe a instância e dispara hooks; `delete(id)` executa `DELETE` direto pelo ID.
- **`softRemove(entidade)`** vs **`softDelete(id)`**: Preenche `@DeleteDateColumn` com `NOW()` sem apagar a linha do MySQL.

---

## 6. Controller, Pipes, Exceções HTTP e Arquivo `.http`

### 6.1 Decorators de Rotas e Parâmetros

#### `src/livros/livros.controller.ts`
```ts
@Controller('livros') // Prefixo: http://localhost:3000/livros
export class LivrosController {
  constructor(private readonly service: LivrosService) {}

  @Post() // Padrão: 201 Created
  create(@Body() dto: CreateLivroDto) {
    return this.service.create(dto);
  }

  @Get() // Padrão: 200 OK — Ex: GET /livros?autor=Martin&page=1&limit=5
  findAll(
    @Query('autor') autor?: string,
    @Query('page', new ParseIntPipe({ optional: true })) page = 1,
    @Query('limit', new ParseIntPipe({ optional: true })) limit = 10,
  ) {
    return this.service.findAll(autor, page, limit);
  }

  // REGRA CRÍTICA: Rotas fixas (/livros/find) DEVEM vir ANTES de rotas dinâmicas (/livros/:id)!
  // Se vier depois, o Nest acha que "find" é o ":id" e o ParseIntPipe dá erro 400!
  @Get('find')
  findByTitulo(@Query('titulo') titulo = '') {
    return this.service.findByTitulo(titulo);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @Patch(':id') // Atualização parcial (NÃO esquecer os dois-pontos em ':id'!)
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateLivroDto,
  ) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT) // 204 (sem corpo na resposta)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}
```
- **`PATCH` vs `PUT`:** `PATCH` atualiza **parcialmente** (envia só os campos alterados, usa `UpdateDto` com `PartialType`); `PUT` substitui o recurso **inteiro**.

### 6.2 Exceções Prontas do `@nestjs/common`
| Exceção NestJS | Status HTTP | Quando lançar |
|---|---|---|
| `BadRequestException('msg')` | `400 Bad Request` | Regra de entrada inválida (também lançada por `ValidationPipe` e `ParseIntPipe`) |
| `UnauthorizedException('msg')` | `401 Unauthorized` | Login inválido ou token JWT ausente/expirado |
| `ForbiddenException('msg')` | `403 Forbidden` | Usuário autenticado, mas sem permissão (`role !== 'admin'`) |
| `NotFoundException('msg')` | `404 Not Found` | Registro com o `id` informado não existe no banco |
| `ConflictException('msg')` | `409 Conflict` | Duplicidade em campo único (`isbn`, `cpf`, `email` → `ER_DUP_ENTRY`) |
| `InternalServerErrorException()` | `500 Internal Error` | Erro inesperado não tratado no servidor |

### 6.3 Testando com REST Client

#### `requests/livros.http`
> **Atenção na sintaxe do `.http`:** Separe cada requisição com `###` e deixe **SEMPRE uma linha em branco** entre os cabeçalhos (`Content-Type`) e o `{` do JSON!

```http
@baseUrl = http://localhost:3000
@token = cole_seu_jwt_aqui_se_houver_auth

### Criar (POST -> 201)
POST {{baseUrl}}/livros
Content-Type: application/json

{
  "titulo": "Clean Code",
  "autor": "Robert C. Martin",
  "isbn": "978-0-13-235088-4",
  "preco": 89.90
}

### Listar com filtro e paginação (GET -> 200)
GET {{baseUrl}}/livros?autor=Robert%20C.%20Martin&page=1&limit=5

### Atualizar parcial (PATCH -> 200)
PATCH {{baseUrl}}/livros/1
Content-Type: application/json
Authorization: Bearer {{token}}

{
  "preco": 79.90
}

### Remover (DELETE -> 204)
DELETE {{baseUrl}}/livros/1
```

---

## 7. Autenticação e Autorização JWT no NestJS (Revisão Projeto `backend` / P2)

Caso o professor misture NestJS + TypeORM com Login JWT:
```bash
npm install @nestjs/jwt
```

#### `src/auth/auth.module.ts`, `src/auth/auth.service.ts`, `src/auth/auth.guard.ts` e `src/tasks/tasks.controller.ts`
```ts
// 1. AuthModule: registrar JwtModule global
JwtModule.register({
  global: true,
  secret: process.env.JWT_SECRET ?? 'segredo-super-secreto',
  signOptions: { expiresIn: '2h' },
});

// 2. AuthService: validar usuário e assinar token
async login(email: string, senha: string) {
  const user = await this.usersRepo.findOneBy({ email });
  if (!user || user.senha !== senha) {
    throw new UnauthorizedException('Credenciais inválidas'); // 401
  }
  const payload = { sub: user.id, email: user.email, role: user.role };
  return { access_token: await this.jwtService.signAsync(payload) };
}

// 3. AuthGuard (protege rotas verificando "Authorization: Bearer <token>")
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly jwt: JwtService) {}
  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const req = ctx.switchToHttp().getRequest();
    const [type, token] = (req.headers['authorization'] ?? '').split(' ');
    if (type !== 'Bearer' || !token) throw new UnauthorizedException('Token ausente');
    try {
      req.user = await this.jwt.verifyAsync(token);
      return true;
    } catch {
      throw new UnauthorizedException('Token inválido ou expirado');
    }
  }
}

// 4. Uso no Controller:
@Controller('tasks')
@UseGuards(AuthGuard) // Protege todas as rotas deste controller (ou coloque só em cima de @Post/@Delete)
export class TasksController {
  @Get()
  listar(@Req() req: any) {
    const userId = req.user.sub; // Dados extraídos do token pelo AuthGuard!
    return this.service.listarDoUsuario(userId);
  }
}
```

---

## 8. Comandos MySQL de Bolso e Solução de Problemas

```sql
-- Criar e selecionar banco
CREATE DATABASE IF NOT EXISTS db_livraria CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE db_livraria;

-- Inspecionar tabelas geradas pelo synchronize: true
SHOW TABLES;
DESCRIBE livros;

-- Consultas e manipulação manual para conferir na prova
SELECT * FROM livros WHERE deletado_em IS NULL ORDER BY id ASC LIMIT 10 OFFSET 0;
INSERT INTO livros (titulo, autor, preco) VALUES ('Dom Casmurro', 'Machado de Assis', 39.90);
UPDATE livros SET preco = 34.90 WHERE id = 1;
DELETE FROM livros WHERE id = 1;
```

| Erro / Sintoma | Causa Exata | Como Resolver |
|---|---|---|
| `ECONNREFUSED 127.0.0.1:3306` | Serviço do MySQL não está rodando | Iniciar serviço MySQL / XAMPP / Docker |
| `Access denied for user 'root'` | Usuário ou senha do `.env` incorretos | Conferir `DB_USER` e `DB_PASS` no `.env` |
| `PUBLIC_KEY_RETRIEVAL_NOT_ALLOWED` | MySQL 8.4 com `caching_sha2_password` sem SSL | Adicionar `extra: { allowPublicKeyRetrieval: true }` no `TypeOrmModule` |
| `Unknown database 'db_livraria'` | O TypeORM cria tabelas, mas **NÃO cria o banco** | Executar `CREATE DATABASE db_livraria;` no MySQL |
| `Nest can't resolve dependencies of XService` | Faltou registrar entidade no módulo | Adicionar `imports: [TypeOrmModule.forFeature([Entidade])]` no módulo |
| `EntityMetadataNotFoundError` | Classe sem `@Entity()` ou sem `autoLoadEntities: true` | Colocar `@Entity()` na classe e `autoLoadEntities: true` no `AppModule` |
| Validação do DTO não roda | Falta `ValidationPipe` ou DTO é `interface` | Configurar `app.useGlobalPipes(new ValidationPipe(...))` e usar `class` |
| `PATCH /livros/1` dá `404 Cannot PATCH` | Esqueceu os `:` no `@Patch('id')` | Corrigir para `@Patch(':id')` |
| `GET /livros/find` dá `400 Validation failed (numeric string)` | `@Get('find')` colocado abaixo de `@Get(':id')` | Mover `@Get('find')` para **antes** de `@Get(':id')` |
| Campo `preco` vem como `"89.90"` (texto) | MySQL devolve `DECIMAL` como `string` | Usar `transformer: { to: v => v, from: v => parseFloat(v) }` na coluna |
| Erro de CORS no navegador (`ionic serve`) | Frontend (`:8100`) bloqueado ao chamar API (`:3000`) | Chamar `app.enableCors()` no `src/main.ts` do NestJS |

---

## 9. Revisão Completa de TypeScript

### 9.1 Tipagem, `interface` vs `type` vs `class` e Utility Types
```ts
// Primitivos, Arrays e Union Types
let nome: string = 'Maria';
let preco: number = 49.9;
let ativo: boolean = true;
let ano: number | null = null; // Union: aceita número OU null
let status: 'PENDENTE' | 'CONFIRMADO' | 'CANCELADO' = 'PENDENTE'; // Literal Union

// Interface: ideal para tipar Models no Ionic/Angular (zero custo em JS)
export interface Venda {
  id: number;
  cliente: string;
  observacao?: string; // '?' = opcional (string | undefined)
  itens: ItemVenda[];
}

// Class: obrigatória quando precisa de instância real ou Decorators (Entities, DTOs, Services, Controllers)
export class ItemVenda {
  constructor(
    public produto: string,
    public quantidade: number,
    public valorUnitario: number,
  ) {}
  get subtotal(): number {
    return this.quantidade * this.valorUnitario;
  }
}

// Utility Types nativos do TypeScript (muito úteis nos Services do Ionic!)
type NovoLivro = Omit<Livro, 'id' | 'criadoEm'>; // Todos os campos menos id e criadoEm
type LivroParcial = Partial<Livro>;              // Todos os campos opcionais (ótimo p/ PATCH)
type ResumoLivro = Pick<Livro, 'id' | 'titulo'>; // Apenas id e titulo
```

### 9.2 Operadores Modernos e Métodos de Array (Cola de Lógica)
```ts
// 1. Optional Chaining (?.) e Nullish Coalescing (??)
// '??' só usa o valor da direita se a esquerda for null ou undefined (mantém 0 e ''!)
// Já '||' troca até quando o valor é 0 ou '' (cuidado!).
const primeiroId = vendas[0]?.id ?? null;
const porta = Number(process.env.PORT ?? 3000);

// 2. Desestruturação e Spread (...)
const { titulo, preco } = livro;                 // Extrai variáveis do objeto
const mesclado = { id, ...dto };                 // Copia e sobrescreve propriedades
const novaLista = [...livros, novoLivro];        // Cria novo array adicionando item

// 3. Métodos de Array (essenciais p/ busca, exclusão local e totais)
// filtrar (ex: remover item da tela ou barra de busca)
const restantes = vendas.filter((v) => v.id !== idExcluido);
const busca = users.filter((u) =>
  u.nome.toLowerCase().includes(termo.toLowerCase()) || String(u.id).includes(termo)
);

// encontrar 1 elemento (retorna o objeto ou undefined)
const selecionada = vendas.find((v) => String(v.id) === String(idSelecionado));

// transformar lista (ex: extrair apenas os títulos)
const nomes = livros.map((l) => l.titulo);

// somar / acumular (ex: total da venda = soma de qtd * valorUnitario)
const valorTotal = itens.reduce((soma, item) => soma + item.quantidade * item.valorUnitario, 0);

// checagens booleanas rápidas
const temEstoqueZero = produtos.some((p) => p.estoque === 0); // algum atende?
const todosPagos = pedidos.every((p) => p.pago);              // todos atendem?
```

---

## 10. Revisão Completa de Ionic + Angular Standalone (P1 + P2 + P3)

### 10.1 Comandos CLI do Ionic e Ciclo de Vida das Páginas
```bash
ionic start meu-app blank --type=angular
ionic serve                                  # Roda em http://localhost:8100
ionic g page produtos                        # Cria página standalone
ionic g service services/produtos            # Cria service
ionic g guard guards/auth                    # Cria CanActivateFn
ionic g interceptor interceptors/auth        # Cria HttpInterceptorFn
```

| Hook | Quando executa | Uso principal |
|---|---|---|
| `constructor()` | Na instanciação da classe | `addIcons({...})`, leituras iniciais simples |
| `ngOnInit()` | **1 única vez** quando o componente inicia | Ler `route.snapshot.paramMap.get('id')` em tela de edição |
| `ionViewWillEnter()` / `ionViewDidEnter()` | **TODA VEZ** que a tela entra/volta ao foco | **Recarregar listagem da API** após voltar da tela de cadastro! |
| `ionViewWillLeave()` | Quando o usuário sai da tela | Limpar timers ou estados temporários |

### 10.2 Configuração Inicial

#### `src/environments/environment.ts`, `src/main.ts` e `src/app/app.routes.ts`
```ts
// src/environments/environment.ts
export const environment = {
  production: false,
  api: 'http://localhost:3000', // Porta onde o NestJS está rodando!
};

// src/main.ts
bootstrapApplication(AppComponent, {
  providers: [
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
    provideIonicAngular(),
    provideHttpClient(withInterceptors([authInterceptor])), // Sem JWT: apenas provideHttpClient()
    provideRouter(routes),
  ],
});

// src/app/app.routes.ts
export const routes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  {
    path: 'login',
    loadComponent: () => import('./login/login.page').then((m) => m.LoginPage),
    canActivate: [guestGuard], // Opcional: impede logado de voltar pro login
  },
  {
    path: 'home',
    loadComponent: () => import('./home/home.page').then((m) => m.HomePage),
    canActivate: [authGuard], // Protege rota
  },
  {
    path: 'livro-form', // Rota de criação
    loadComponent: () => import('./livro-form/livro-form.page').then((m) => m.LivroFormPage),
  },
  {
    path: 'livro-form/:id', // Rota de edição com parâmetro :id
    loadComponent: () => import('./livro-form/livro-form.page').then((m) => m.LivroFormPage),
  },
];
```

### 10.3 Service Completo com `HttpClient`

#### `src/app/services/livros.service.ts`
```ts
import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { Livro } from '../models/livro.model';

@Injectable({ providedIn: 'root' })
export class LivrosService {
  private http = inject(HttpClient);
  private url = `${environment.api}/livros`;

  // GET /livros?autor=...&page=1&limit=10
  listar(autor?: string, page = 1, limit = 10) {
    let params = new HttpParams().set('page', page).set('limit', limit);
    if (autor) params = params.set('autor', autor);
    return this.http.get<Livro[]>(this.url, { params });
  }

  buscarPorId(id: number | string) {
    return this.http.get<Livro>(`${this.url}/${id}`);
  }

  cadastrar(dados: Partial<Livro>) {
    return this.http.post<Livro>(this.url, dados);
  }

  // Atenção: no NestJS do PDF usamos @Patch(':id')! (Se a API usar @Put, troque para this.http.put)
  atualizar(id: number | string, dados: Partial<Livro>) {
    return this.http.patch<Livro>(`${this.url}/${id}`, dados);
  }

  remover(id: number | string) {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
```

### 10.4 Autenticação JWT Completa no Ionic (`LoginService` + `Interceptor` + **3 Guards Corretos**)
> `npm install jwt-decode` (para ler `sub`, `email`, `role`, `exp` de dentro do token JWT)

#### `src/app/services/login.service.ts`, `src/app/interceptors/auth-interceptor.ts` e `src/app/guards/*.ts`
```ts
// 1. login.service.ts
export interface JwtPayload { sub: number; email: string; role: 'admin' | 'user'; exp?: number; }

@Injectable({ providedIn: 'root' })
export class LoginService {
  private http = inject(HttpClient);
  private url = `${environment.api}/auth/login`;

  login(credenciais: { email: string; password: string }) {
    return this.http.post<{ access_token: string }>(this.url, credenciais);
  }
  setToken(token: string) { localStorage.setItem('TOKEN', token); }
  getToken(): string | null { return localStorage.getItem('TOKEN'); }
  logout() { localStorage.removeItem('TOKEN'); }

  getPayload(): JwtPayload | null {
    const token = this.getToken();
    if (!token) return null;
    try { return jwtDecode<JwtPayload>(token); } catch { return null; }
  }
}

// 2. auth-interceptor.ts (clona a requisição e injeta o header Authorization)
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = inject(LoginService).getToken();
  if (!token) return next(req);
  return next(req.clone({
    headers: req.headers.set('Authorization', `Bearer ${token}`),
  }));
};

// 3. Os 3 Guards clássicos de prova (authGuard, guestGuard e adminGuard):
export const authGuard: CanActivateFn = () => {
  const loginService = inject(LoginService);
  const router = inject(Router);
  if (loginService.getToken()) return true;
  router.navigate(['/login']);
  return false;
};

export const guestGuard: CanActivateFn = () => {
  const loginService = inject(LoginService);
  const router = inject(Router);
  if (!loginService.getToken()) return true; // SÓ entra no /login se NÃO estiver logado!
  router.navigate(['/home']);
  return false;
};

export const adminGuard: CanActivateFn = () => {
  const loginService = inject(LoginService);
  const router = inject(Router);
  const usuario = loginService.getPayload();
  if (usuario && usuario.role === 'admin') return true; // Exige perfil admin no token!
  router.navigate([usuario ? '/home' : '/login']);
  return false;
};
```

### 10.5 Página de Listagem Completa (`signal`, `Searchbar`, `Select`, `Grid`, `Alert`, `Toast`)

#### `src/app/home/home.page.ts`
```ts
@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  imports: [
    IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonIcon,
    IonContent, IonSearchbar, IonList, IonItem, IonLabel, IonNote,
    RouterLink, CurrencyPipe, DatePipe,
  ],
})
export class HomePage {
  private service = inject(LivrosService);
  protected router = inject(Router);
  private alertCtrl = inject(AlertController);
  private toastCtrl = inject(ToastController);

  protected livros = signal<Livro[]>([]);
  protected todosLivros: Livro[] = []; // Guarda cópia p/ filtro local rápido

  constructor() {
    addIcons({ addCircle, trash, create }); // Ícones ionicons precisam ser registrados!
  }

  ionViewDidEnter() {
    this.carregar();
  }

  carregar() {
    this.service.listar().subscribe({
      next: (dados) => {
        this.todosLivros = dados;
        this.livros.set(dados);
      },
      error: () => this.mostrarToast('Erro ao carregar livros da API', 'danger'),
    });
  }

  filtrarBusca(event: Event) {
    const query = (event.target as HTMLIonSearchbarElement).value?.toLowerCase().trim() ?? '';
    if (!query) {
      this.livros.set(this.todosLivros);
      return;
    }
    this.livros.set(
      this.todosLivros.filter(
        (l) => l.titulo.toLowerCase().includes(query) || l.autor.toLowerCase().includes(query),
      ),
    );
  }

  async confirmarExclusao(id: number) {
    const alert = await this.alertCtrl.create({
      header: 'Confirmar exclusão',
      message: `Deseja realmente excluir o livro #${id}?`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { text: 'Excluir', role: 'destructive', handler: () => this.excluir(id) },
      ],
    });
    await alert.present();
  }

  private excluir(id: number) {
    this.service.remover(id).subscribe({
      next: () => {
        this.livros.update((lista) => lista.filter((item) => item.id !== id));
        this.mostrarToast('Livro removido com sucesso!', 'success');
      },
      error: () => this.mostrarToast('Não foi possível excluir.', 'danger'),
    });
  }

  private async mostrarToast(message: string, color: 'success' | 'danger') {
    const toast = await this.toastCtrl.create({ message, color, duration: 2500, position: 'top' });
    await toast.present();
  }
}
```

### 10.6 Template HTML com `@for`, `@if`, `ion-searchbar`, `ion-grid` e Pipes

#### `src/app/home/home.page.html`
```html
<ion-header>
  <ion-toolbar>
    <ion-title>Livraria</ion-title>
    <ion-buttons slot="end">
      <ion-button routerLink="/livro-form">
        <ion-icon slot="start" name="add-circle"></ion-icon> Novo
      </ion-button>
    </ion-buttons>
  </ion-toolbar>
</ion-header>

<ion-content class="ion-padding">
  <ion-searchbar placeholder="Buscar título ou autor..." [debounce]="400" (ionInput)="filtrarBusca($event)"></ion-searchbar>

  <ion-list>
    @for (item of livros(); track item.id) {
      <ion-item>
        <ion-label>
          <h2>{{ item.titulo }}</h2>
          <p>Autor: {{ item.autor }} | Editora: {{ item.editora ?? '—' }}</p>
          <p>Preço: <strong>{{ item.preco | currency:'BRL' }}</strong></p>
        </ion-label>
        <ion-button fill="outline" (click)="router.navigate(['/livro-form', item.id])">Editar</ion-button>
        <ion-button color="danger" (click)="confirmarExclusao(item.id)">Excluir</ion-button>
      </ion-item>
    } @empty {
      <ion-note>Nenhum livro encontrado.</ion-note>
    }
  </ion-list>

  <!-- Alternativa em Tabela (ion-grid / ion-row / ion-col — estilo P1): -->
  <ion-grid>
    <ion-row>
      <ion-col><strong>ID</strong></ion-col>
      <ion-col><strong>Título</strong></ion-col>
      <ion-col><strong>Preço</strong></ion-col>
    </ion-row>
    @for (item of livros(); track item.id) {
      <ion-row>
        <ion-col>{{ item.id }}</ion-col>
        <ion-col>{{ item.titulo }}</ion-col>
        <ion-col>{{ item.preco | currency:'BRL' }}</ion-col>
      </ion-row>
    }
  </ion-grid>
</ion-content>
```

### 10.7 Cadastro e Edição com `ReactiveFormsModule` + `ion-select` (Relacionamento FK, estilo P1)

#### `src/app/livro-form/livro-form.page.ts`
```ts
@Component({
  selector: 'app-livro-form',
  templateUrl: './livro-form.page.html',
  imports: [
    IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonItem,
    IonInput, IonSelect, IonSelectOption, IonButton, IonNote,
    ReactiveFormsModule, RouterLink,
  ],
})
export class LivroFormPage implements OnInit {
  private fb = inject(NonNullableFormBuilder);
  private service = inject(LivrosService);
  private categoriasService = inject(CategoriasService); // Caso tenha select de outra tabela!
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  protected categorias = signal<Categoria[]>([]);
  protected idEdicao: string | null = null;

  protected form = this.fb.group({
    titulo: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(150)]],
    autor: ['', [Validators.required, Validators.maxLength(100)]],
    isbn: [''],
    editora: [''],
    anoPublicacao: [2024, [Validators.min(1000), Validators.max(2100)]],
    preco: [0, [Validators.required, Validators.min(0)]],
    categoriaId: [0, [Validators.required]], // Caso tenha chave estrangeira!
  });

  ngOnInit() {
    // Carrega opções do <ion-select> se houver relacionamento
    this.categoriasService.listar().subscribe((lista) => this.categorias.set(lista));

    // Se a URL tiver :id (/livro-form/3), busca os dados e preenche o formulário
    this.idEdicao = this.route.snapshot.paramMap.get('id');
    if (this.idEdicao) {
      this.service.buscarPorId(this.idEdicao).subscribe({
        // DICA DE OURO: prefira patchValue() em vez de setValue()!
        // setValue() quebra se a API devolver campos extras (id, criadoEm, deletadoEm) que não estão no form!
        next: (livro) => this.form.patchValue(livro),
      });
    }
  }

  salvar() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const raw = this.form.getRawValue();
    // Atenção ao ValidationPipe(forbidNonWhitelisted) do NestJS:
    // Nunca envie "id" ou strings vazias "" em campos @IsISBN() opcionais!
    const payload = {
      titulo: raw.titulo,
      autor: raw.autor,
      isbn: raw.isbn || undefined,
      editora: raw.editora || undefined,
      anoPublicacao: Number(raw.anoPublicacao),
      preco: Number(raw.preco),
    };

    const req$ = this.idEdicao
      ? this.service.atualizar(this.idEdicao, payload)
      : this.service.cadastrar(payload);

    req$.subscribe({
      next: () => this.router.navigate(['/home']),
      error: (err) => console.error('Erro da API:', err.error?.message ?? err),
    });
  }
}
```

#### `src/app/livro-form/livro-form.page.html`
```html
<ion-content class="ion-padding">
  <form [formGroup]="form" (ngSubmit)="salvar()">
    <ion-list>
      <ion-item>
        <ion-input label="Título *" labelPlacement="stacked" formControlName="titulo"></ion-input>
      </ion-item>
      @if (form.controls.titulo.touched && form.controls.titulo.invalid) {
        <ion-note color="danger">Informe um título válido (mín. 2 caracteres).</ion-note>
      }

      <ion-item>
        <ion-input label="Autor *" labelPlacement="stacked" formControlName="autor"></ion-input>
      </ion-item>

      <ion-item>
        <ion-input label="Preço *" type="number" step="0.01" labelPlacement="stacked" formControlName="preco"></ion-input>
      </ion-item>

      <!-- Select populado pela API (ex: Categoria / Médico / Paciente) -->
      <ion-item>
        <ion-select label="Categoria" labelPlacement="stacked" formControlName="categoriaId">
          @for (cat of categorias(); track cat.id) {
            <ion-select-option [value]="cat.id">{{ cat.nome }}</ion-select-option>
          }
        </ion-select>
      </ion-item>
    </ion-list>

    <ion-button color="medium" routerLink="/home">Cancelar</ion-button>
    <ion-button type="submit" [disabled]="form.invalid">
      {{ idEdicao ? 'Salvar Alterações' : 'Cadastrar' }}
    </ion-button>
  </form>
</ion-content>
```
> **Pegadinha de integração Ionic ↔ NestJS:** Se o formulário do Ionic tiver `id: [0]` no `formBuilder.group` e você enviar `this.form.getRawValue()` direto no `POST /livros`, o NestJS com `forbidNonWhitelisted: true` vai responder **`400 Bad Request ("property id should not exist")`**! Por isso, no `POST`/`PATCH` para o NestJS, monte o objeto sem `id` (ou não coloque `id` dentro do `formBuilder.group`)!
