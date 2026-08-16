import { BadRequestException, Injectable } from '@nestjs/common';
import { CreateTicketDto } from './dto/create-ticket.dto';
import { UpdateTicketDto } from './dto/update-ticket.dto';
import { Ticket } from './entities/ticket.entity';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { UsersService } from '../users/users.service';

@Injectable()
export class TicketsService {
  constructor(
    @InjectRepository(Ticket)
    private readonly ticketRepository: Repository<Ticket>,
    private readonly userService: UsersService,
  ) {}
  async create(createTicketDto: CreateTicketDto): Promise<Ticket> {
    const { userId, replyTo, ...TicketData } = createTicketDto;
    const user = await this.userService.findOne(userId);

    let replyToTicket = null;
    if (replyTo) {
      replyToTicket = await this.ticketRepository.findOne({
        where: { id: replyTo },
        relations: ['replyTo'],
      });
      if (replyToTicket.replyTo) {
        throw new BadRequestException('Ticket already has a reply');
      }
    }

    const ticket = this.ticketRepository.create({
      ...TicketData,
      user,
      replyTo: replyToTicket,
    });
    return this.ticketRepository.save(ticket);
  }

  async findAll(): Promise<Ticket[]> {
    const tickets = await this.ticketRepository
      .createQueryBuilder('tickets')
      .where('tickets.replyTo IS NULL')
      .getMany();
    return tickets;
  }

  async findOne(id: number): Promise<any> {
    const ticket = await this.ticketRepository.findOneOrFail({
      where: { id },
      relations: ['replies', 'replyTo'],
    });
    return ticket;
  }
}
