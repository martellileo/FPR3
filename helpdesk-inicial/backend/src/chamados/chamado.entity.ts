import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('chamados')
export class Chamado {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 100, nullable: false })
  titulo: string;

  @Column({ nullable: false})
  descricao: string;

  @Column({ nullable: false})
  solicitante: string;

  @Column()
  prioridade: string;

  @Column()
  status: string;
}
