// import { Address } from 'src/address/entities/address.entity';
import { Address } from '../../address/entities/address.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { orderStatusEnum } from '../enum/orderStatusEnum';
// import { User } from 'src/users/entities/user.entity';
import { User } from '../../users/entities/user.entity';
import { OrderItem } from './order-item.entity';

@Entity('orders')
export class Order {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => User, (user) => user.orders)
  user: User;

  @Column({
    type: 'enum',
    enum: orderStatusEnum,
    default: orderStatusEnum.PENDING,
  })
  status: orderStatusEnum;

  @Column({ type: 'timestamp', nullable: true })
  paid_time: Date;

  @ManyToOne(() => Address, (address) => address.orders)
  @JoinColumn({ name: 'address_id' })
  address: Address;

  @OneToMany(() => OrderItem, (orderItem) => orderItem.order)
  items: OrderItem[];

  @Column({ type: 'bigint', default: 0 })
  total_price: number;

  @Column({ type: 'varchar', nullable: true })
  discount_code: string;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
