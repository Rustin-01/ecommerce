import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber } from 'class-validator';

export class RoleToUserDto {
  @IsNumber()
  @IsNotEmpty()
  @ApiProperty({ example: 1 })
  user_id: number;

  @IsNumber()
  @IsNotEmpty()
  @ApiProperty({ example: 1 })
  role_id: number;
}
