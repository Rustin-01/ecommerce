import { IsNotEmpty, IsNumber } from 'class-validator';

export class VerifyPaymentDto {
  @IsNumber()
  @IsNotEmpty()
  trackId: number;

  @IsNumber()
  @IsNotEmpty()
  orderId: number;
}
