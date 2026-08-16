import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Res,
  HttpStatus,
} from '@nestjs/common';
import { OrderService } from './order.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { Response } from 'express';
import { PaymentOrderDto } from './dto/payment-order.dto';
import { VerifyPaymentDto } from './dto/verify-payment.dto';
import { ApiBearerAuth } from '@nestjs/swagger';

@Controller('orders')
@ApiBearerAuth()
export class OrderController {
  constructor(private readonly ordersService: OrderService) {}

  @Post()
  async create(@Body() createOrderDto: CreateOrderDto, @Res() res: Response) {
    const order = await this.ordersService.create(createOrderDto);

    return res.status(HttpStatus.OK).json({
      statusCode: HttpStatus.OK,
      data: order,
      message: 'order created successfully',
    });
  }

  @Get()
  async findAll(@Res() res: Response) {
    const orders = await this.ordersService.findAll();

    return res.status(HttpStatus.OK).json({
      statusCode: HttpStatus.OK,
      data: orders,
      message: 'orders fetched successfully',
    });
  }

  @Get(':id')
  async findOne(@Param('id') id: string, @Res() res: Response) {
    const order = await this.ordersService.findOne(+id);

    return res.status(HttpStatus.OK).json({
      statusCode: HttpStatus.OK,
      data: order,
      message: 'order fetched successfully',
    });
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() updateOrderDto: UpdateOrderDto,
    @Res() res: Response,
  ) {
    const order = await this.ordersService.update(+id, updateOrderDto);

    return res.status(HttpStatus.OK).json({
      statusCode: HttpStatus.OK,
      data: order,
      message: 'Order updated successfully',
    });
  }

  @Delete(':id')
  async remove(@Param('id') id: string, @Res() res: Response) {
    await this.ordersService.remove(+id);

    return res.status(HttpStatus.OK).json({
      statusCode: HttpStatus.OK,
      message: 'Order deleted successfully',
    });
  }

  @Post('/start-payment')
  async startPayment(
    @Body() paymentOrderDto: PaymentOrderDto,
    @Res() res: Response,
  ) {
    const responsePay = await this.ordersService.startPayment(
      paymentOrderDto.orderId,
    );

    return res.status(HttpStatus.OK).json({
      statusCode: HttpStatus.OK,
      data: {
        ...responsePay,
        payment_url: `https://gateway.zibal.ir/start/${responsePay.trackId}`,
      },
      message: 'payment link created successfully',
    });
  }

  @Post('/verify-payment')
  async verifyPayment(
    @Body() verifyPaymentDto: VerifyPaymentDto,
    @Res() res: Response,
  ) {
    const responsePay = await this.ordersService.verifyPayment(
      verifyPaymentDto.trackId,
      verifyPaymentDto.orderId,
    );

    return res.status(HttpStatus.OK).json({
      statusCode: HttpStatus.OK,
      data: responsePay,
      message: 'payment processed successfully',
    });
  }
}
