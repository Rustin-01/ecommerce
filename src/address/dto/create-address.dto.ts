import { IsNotEmpty, IsOptional, IsString, Length } from 'class-validator';

export class CreateAddressDto {
  @IsNotEmpty()
  userId: number;

  @IsString()
  @IsNotEmpty()
  province: string;

  @IsString()
  @IsNotEmpty()
  city: string;

  @IsString()
  @Length(10, 10)
  postal_code: string;

  @IsString()
  @IsNotEmpty()
  address: string;

  @IsString()
  @Length(11, 11)
  reciever_mobile: string;

  @IsOptional()
  @IsString()
  description?: string;
}
