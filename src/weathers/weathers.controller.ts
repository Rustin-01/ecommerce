import { Controller, Get, Param } from '@nestjs/common';
import { WeathersService } from './weathers.service';
import { Public } from '../auth/decorators/public.decorator';

@Controller('weathers')
@Public()
export class WeathersController {
  constructor(private readonly weathersService: WeathersService) {}

  @Get(':city')
  async create(@Param('city') city: string) {
    return await this.weathersService.getWeather(city);
  }
}
