import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Res,
  HttpStatus,
  Put,
  UseInterceptors,
} from '@nestjs/common';
import { AddressService } from './address.service';
import { CreateAddressDto } from './dto/create-address.dto';
import { UpdateAddressDto } from './dto/update-address.dto';
import { Response } from 'express';
import { ApiBearerAuth } from '@nestjs/swagger';
import { Roles } from 'src/auth/decorators/roles.decorator';
import Role from 'src/users/enum/userRole';
import { permissions } from '../auth/decorators/permissions.decorator';
import { LoggingInterceptor } from 'src/interceptors/logging.interceptor';
import { ResponseFormatInterceptor } from 'src/interceptors/response-format.interceptor';

@Controller('addresses')
// @UseInterceptors(LoggingInterceptor, ResponseFormatInterceptor)
// @Roles(Role.Admin)
@ApiBearerAuth()
export class AddressController {
  constructor(private readonly addressService: AddressService) {}

  @Post()
  async create(
    @Body() createAddressDto: CreateAddressDto,
    @Res() res: Response,
  ) {
    const address = await this.addressService.create(createAddressDto);

    return res.status(HttpStatus.OK).json({
      statusCode: HttpStatus.OK,
      data: address,
      message: 'address created successfully',
    });
  }

  @Get()
  async findAll() {
    const addresses = await this.addressService.findAll();

    return addresses;
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const address = await this.addressService.findOne(+id);

    return address;
  }

  @Put(':id')
  async update(
    @Param('id') id: string,
    @Body() updateAddressDto: UpdateAddressDto,
    @Res() res: Response,
  ) {
    const address = await this.addressService.update(+id, updateAddressDto);

    return res.status(HttpStatus.OK).json({
      statusCode: HttpStatus.OK,
      data: address,
      message: 'address updated successfully',
    });
  }

  @Delete(':id')
  @permissions('address:delete:own')
  async remove(@Param('id') id: string, @Res() res: Response) {
    await this.addressService.remove(+id);

    return res.status(HttpStatus.OK).json({
      statusCode: HttpStatus.OK,
      message: 'address deleted successfully',
    });
  }
}
