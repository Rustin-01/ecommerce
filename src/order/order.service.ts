import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Order } from './entities/order.entity';
import { Repository } from 'typeorm';
import { OrderItem } from './entities/order-item.entity';
import { UsersService } from '../users/users.service';
import { AddressService } from '../address/address.service';
import { ProductsService } from '../products/products.service';
import { orderStatusEnum } from './enum/orderStatusEnum';
import { HttpService } from '@nestjs/axios';
import { lastValueFrom } from 'rxjs';
import { EventEmitter2 } from '@nestjs/event-emitter';

@Injectable()
export class OrderService {
  constructor(
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,
    @InjectRepository(OrderItem)
    private readonly orderItemRepository: Repository<OrderItem>,
    private readonly usersService: UsersService,
    private readonly addressService: AddressService,
    private readonly productsService: ProductsService,
    private readonly httpService: HttpService,
    private eventEmitter: EventEmitter2,
  ) {}
  async create(createOrderDto: CreateOrderDto): Promise<Order> {
    const user = await this.usersService.findOne(createOrderDto.userId);

    const address = await this.addressService.findOne(createOrderDto.addressId);

    const order = this.orderRepository.create({
      user,
      address,
      discount_code: createOrderDto.discount_code,
      status: createOrderDto.status || orderStatusEnum.PENDING,
    });

    const savedOrder = await this.orderRepository.save(order);

    let totalPrice = 0;
    if (createOrderDto.items && createOrderDto.items.length > 0) {
      const orderItems = createOrderDto.items.map(async (item) => {
        const product = await this.productsService.findOne(item.productId);
        totalPrice += product.price;

        const orderItem = this.orderItemRepository.create({
          order: savedOrder,
          product,
        });
        return this.orderItemRepository.save(orderItem);
      });
      await Promise.all(orderItems);
    }
    await this.orderRepository.update(
      { id: savedOrder.id },
      { total_price: totalPrice },
    );
    const returned_order = await this.orderRepository.findOne({
      where: { id: savedOrder.id },
      relations: ['user', 'address', 'items', 'items.product'],
    });

    this.eventEmitter.emit('factor.create', returned_order);

    this.eventEmitter.emit('sms.send', {
      message: `order number ${returned_order.id} confirmed successfully ✅`,
      mobile: '09129876543',
    });

    return returned_order;
  }

  async update(id: number, updateOrderDto: UpdateOrderDto): Promise<Order> {
    const order = await this.orderRepository.findOne({ where: { id } });
    if (!order) {
      throw new NotFoundException(`Order ${id} not found`);
    }

    if (updateOrderDto.status) {
      order.status = updateOrderDto.status;
    }
    if (updateOrderDto.discount_code) {
      order.discount_code = updateOrderDto.discount_code;
    }
    // if (updateOrderDto.total_price) {
    //   order.total_price = updateOrderDto.total_price;
    // }

    if (updateOrderDto.addressId) {
      const address = await this.addressService.findOne(
        updateOrderDto.addressId,
      );
      order.address = address;
    }
    return this.orderRepository.save(order);
  }

  async findAll(): Promise<Order[]> {
    return this.orderRepository.find({
      relations: ['user', 'address', 'items', 'items.product'],
    });
  }

  async findOne(id: number): Promise<Order> {
    const order = await this.orderRepository.findOne({
      where: { id },
      relations: ['user', 'address', 'items', 'items.product'],
    });
    if (!order) {
      throw new NotFoundException(`Order ${id} not found`);
    }
    return order;
  }

  async remove(id: number): Promise<void> {
    const result = await this.orderRepository.delete(id);

    if (result.affected === 0) {
      throw new NotFoundException(`Order ${id} not found`);
    }
  }

  async startPayment(orderId: number) {
    const order = await this.findOne(orderId);
    const request = this.httpService.post(
      'https://gateway.zibal.ir/v1/request',
      {
        merchant: 'zibal',
        amount: order.total_price * 10,
        callbackUrl: 'http://google.com',
        orderId: orderId,
      },
    );
    const responseBody = await lastValueFrom(request);

    return responseBody.data;
  }

  async verifyPayment(trackId: number, orderId: number) {
    const request = this.httpService.post(
      'https://gateway.zibal.ir/v1/verify',
      {
        merchant: 'zibal',
        trackId,
      },
    );
    const responseBody = await lastValueFrom(request);

    if (responseBody.data.result == 100) {
      const order = await this.findOne(orderId);
      order.status = orderStatusEnum.COMPLETED;
      await this.orderRepository.save(order);
    }

    return responseBody.data;
  }
}
