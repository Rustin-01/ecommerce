import { User } from '../../users/entities/user.entity';
import {
  Column,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('tickets')
export class Ticket {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  title: string;

  @Column()
  subject: string;

  @Column()
  description: string;

  @ManyToOne(() => User, (user: User) => user.tickets)
  user: User;

  @ManyToOne(() => Ticket, (ticket: Ticket) => ticket.replies, {
    nullable: true,
  })
  replyTo: Ticket;

  @OneToMany(() => Ticket, (ticket: Ticket) => ticket.replyTo)
  replies: Ticket[];
}
