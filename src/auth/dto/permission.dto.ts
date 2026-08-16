import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';

export class PermissionDto {
  @IsNotEmpty()
  @ApiProperty({ example: ['module.method', 'module.method'], type: [String] })
  name: string[];
}
