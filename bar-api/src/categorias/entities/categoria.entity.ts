import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Drink } from '../../drinks/entities/drink.entity.js';

@Entity('categorias')
export class Categoria {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 80, unique: true })
  nome: string;

  @OneToMany(() => Drink, (drink) => drink.categoria)
  drinks: Drink[];
}
