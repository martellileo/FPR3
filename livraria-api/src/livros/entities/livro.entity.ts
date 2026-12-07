import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('livros')
export class Livro {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 150 })
  titulo: string;

  @Column({ length: 100 })
  autor: string;

  @Column({ length: 20, unique: true, nullable: true })
  isbn: string | null;

  @Column({ length: 80, nullable: true })
  editora: string | null;

  @Column({ name: 'ano_publicacao', type: 'int', nullable: true })
  anoPublicacao: number | null;

  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
    default: 0,
    // o MySQL devolve DECIMAL como string; convertemos para number
    transformer: {
      to: (value: number) => value,
      from: (value: string) => parseFloat(value),
    },
  })
  preco: number;

  @CreateDateColumn({ name: 'criado_em' })
  criadoEm: Date;

  @UpdateDateColumn({ name: 'atualizado_em' })
  atualizadoEm: Date;

  @DeleteDateColumn({ name: 'deletado_em' })
  deletadoEm: Date | null;
}
