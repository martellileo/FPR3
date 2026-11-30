import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";

@Entity('livros')
export class Livro {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ length: 150, nullable: false })
    titulo: string;

    @Column({ length: 100 })
    autor: string;

    @Column({
        name: 'ano_publicacao', type: 'int', nullable: true
    })
    anoPublicacao: number | null;

    @Column({
        type: 'decimal',
        precision: 10,
        scale: 2,
        default: 0,
        // o MySQL devolve DECIMAL como string; convertemos paranumber 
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
}
