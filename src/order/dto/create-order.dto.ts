import {
  IsArray,
  IsDateString,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { orderStatusEnum } from '../enum/orderStatusEnum';
import { Type } from 'class-transformer';
import { CreateOrderItemDto } from './create-order-item.dto';

export class CreateOrderDto {
  @IsNumber()
  userId: number;

  @IsEnum(orderStatusEnum)
  @IsOptional()
  status?: orderStatusEnum;

  @IsDateString()
  @IsOptional()
  paid_time?: Date;

  @IsNumber()
  addressId: number;

  // @IsNumber()
  // total_price: number;

  @IsString()
  @IsOptional()
  discount_code?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateOrderItemDto)
  items: CreateOrderItemDto[];
}
