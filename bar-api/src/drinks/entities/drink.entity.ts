import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Categoria } from '../../categorias/entities/categoria.entity.js';

@Entity('drinks')
export class Drink {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ length: 120, unique: true, nullable: false })
    nome: string;

    @Column({ nullable: false, length: 80})
    baseAlcoolica: string;

    @Column({ type: 'varchar', nullable: true, length: 255})
    ingredientes: string | null;

    @Column({ type: 'int', name: 'volume_ml', nullable: true})
    volumeMl: number | null;

    @Column({ type: 'boolean', default: true})
    alcoolico: boolean;

    @Column({ type: 'decimal', precision: 10, scale: 2, default: 0, transformer: {
        to: (value: number) => value,
        from: (value: string | null) => (value === null ? 0: parseFloat(value)),
    }})
    preco: number;

    @Column({ name: 'categoria_id', type: 'int', nullable: true })
    categoriaId: number | null;

    @ManyToOne(() => Categoria, (cat) => cat.drinks, {
      eager: true,
      onDelete: 'RESTRICT',
      nullable: true,
    })
    @JoinColumn({ name: 'categoria_id' })
    categoria: Categoria | null;

    @CreateDateColumn({ name: 'criado_em' })
    criadoEm: Date;

    @UpdateDateColumn({ name: 'atualizado_em' })
    atualizadoEm: Date;

    @DeleteDateColumn({ name: 'deletado_em' })
    deletadoEm: Date | null;
}
