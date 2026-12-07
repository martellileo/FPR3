import { ConflictException, NotFoundException, ValidationPipe } from '@nestjs/common';
import { CreateLivroDto } from './dto/create-livro.dto';
import { UpdateLivroDto } from './dto/update-livro.dto';
import { LivrosService } from './livros.service';

describe('LivrosService & DTOs (PDF Exercícios 1 a 6)', () => {
  const pipe = new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  });

  const makeService = (overrides: Record<string, jest.Mock> = {}) => {
    const repo = {
      create: jest.fn((dto) => ({ ...dto })),
      save: jest.fn(async (entity) => ({ id: 1, ...entity })),
      find: jest.fn(async () => []),
      findOneBy: jest.fn(async ({ id }) => (id === 1 ? { id: 1, titulo: 'Clean Code' } : null)),
      preload: jest.fn(async ({ id, ...dto }) => (id === 1 ? { id: 1, ...dto } : undefined)),
      softRemove: jest.fn(async () => undefined),
      ...overrides,
    };
    return { service: new LivrosService(repo as any), repo };
  };

  it('Ex 1: valida @IsISBN e retorna 409 Conflict em duplicidade (ER_DUP_ENTRY)', async () => {
    await expect(
      pipe.transform(
        { titulo: 'A', autor: 'B', isbn: 'invalido' },
        { type: 'body', metatype: CreateLivroDto },
      ),
    ).rejects.toThrow();

    const { service } = makeService({
      save: jest.fn().mockRejectedValue({ code: 'ER_DUP_ENTRY' }),
    });
    await expect(
      service.create({ titulo: 'A', autor: 'B', isbn: '978-0-13-235088-4' }),
    ).rejects.toThrow(ConflictException);
  });

  it('Ex 2 e Ex 3: filtra por autor e calcula take/skip na paginação', async () => {
    const { service, repo } = makeService();
    await service.findAll('Robert C. Martin', 3, 5);
    expect(repo.find).toHaveBeenCalledWith({
      where: { autor: 'Robert C. Martin' },
      order: { id: 'ASC' },
      take: 5,
      skip: 10,
    });
  });

  it('Ex 4: usa softRemove em vez de remove e lança 404 se não existir', async () => {
    const { service, repo } = makeService();
    await service.remove(1);
    expect(repo.softRemove).toHaveBeenCalledWith({ id: 1, titulo: 'Clean Code' });
    await expect(service.remove(999)).rejects.toThrow(NotFoundException);
  });

  it('Ex 5 e Ex 6: bloqueia mass assignment (id) e herda editora MaxLength(80) no UpdateLivroDto', async () => {
    await expect(
      pipe.transform(
        { id: 100, titulo: 'A', autor: 'B' },
        { type: 'body', metatype: CreateLivroDto },
      ),
    ).rejects.toThrow();

    await expect(
      pipe.transform(
        { editora: 'E'.repeat(81) },
        { type: 'body', metatype: UpdateLivroDto },
      ),
    ).rejects.toThrow();

    const valido = await pipe.transform(
      { editora: 'Alta Books' },
      { type: 'body', metatype: UpdateLivroDto },
    );
    expect(valido).toEqual({ editora: 'Alta Books' });
  });
});
