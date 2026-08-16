import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber } from 'class-validator';

export class PermissionToRoleDto {
  @IsNumber()
  @IsNotEmpty()
  @ApiProperty({ example: 1 })
  permission_id: number;

  @IsNumber()
  @IsNotEmpty()
  @ApiProperty({ example: 1 })
  role_id: number;
}
