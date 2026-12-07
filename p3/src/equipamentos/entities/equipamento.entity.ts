import {
    Column,
    CreateDateColumn,
    Entity,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
} from 'typeorm'
import { categoria } from './categoria.js';
import { status } from './status.js';

@Entity('equipamentos')
export class Equipamento {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({length: 100, nullable: false})
    nome: string;

    @Column({length: 9, unique: true, nullable: false})
    patrimonio: string;

    @Column({})
    categoria: string;

    @Column({default: 'DISPONIVEL'})
    status: string;

    @Column({length: 100, nullable: true, type:'varchar'})
    localizacao: string | null;

    @Column({
        type: 'decimal',
        precision: 10,
        scale: 2,
        nullable: false,
        transformer: {
            to: (value: number) => value,
            from: (value: string) => parseFloat(value),
        },
    })
    valor: number;

    @CreateDateColumn({name: 'criado_em'})
    criadoEm: Date;

    @UpdateDateColumn({name: 'atualizado_em'})
    atualizadoEm: Date;
}
