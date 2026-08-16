import { IsEnum, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import Role from '../enum/userRole';

export class UpdateUserDto {
  @IsString()
  @IsNotEmpty()
  display_name: string;

  @IsEnum(Role)
  @IsOptional()
  role: Role;
}
