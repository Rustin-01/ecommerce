import { Transform } from 'class-transformer';
import {
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  Length,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';
import Role from '../enum/userRole';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateUserDto {
  @ApiProperty({
    description: 'The mobile number of the user',
    example: '09123456789',
  })
  @IsString()
  @IsNotEmpty()
  @Length(11, 11)
  // @Matches(/^.{11}$/)
  @Transform(({ value }) => value.trim())
  mobile: string;

  @ApiProperty({
    description: 'The display name of the user',
    example: 'Rustin',
  })
  @IsString()
  @IsNotEmpty()
  display_name: string;

  @ApiPropertyOptional({
    description: 'The password of the user',
    example: '12345678',
  })
  @IsString()
  @IsOptional()
  @MinLength(8)
  @MaxLength(16)
  password: string;

  @ApiPropertyOptional({
    description: 'The role of the user',
    example: Role.NormalUser,
    enum: Role,
  })
  @IsEnum(Role)
  @IsOptional()
  role: Role;
}
