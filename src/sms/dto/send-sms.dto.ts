import { Transform } from 'class-transformer';
import { IsArray, IsNotEmpty, IsString, Matches } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class SendSmsDto {
  @ApiProperty({
    description: 'mobile numbers',
    example: '["09129876543", "09129876544"]',
  })
  @IsArray()
  @IsNotEmpty()
  mobile: string[];

  @ApiProperty({
    description: 'message text',
    example: 'This is a test messsage',
  })
  @IsString()
  @IsNotEmpty()
  message: string;
}
