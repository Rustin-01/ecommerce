import { Controller, Get } from '@nestjs/common';
import { SeederService } from './seeder.service';
import { Public } from '../auth/decorators/public.decorator';

@Controller('seeder')
export class SeederController {
  constructor(private seederService: SeederService) {}

  @Get('seed_permission_and_role')
  @Public()
  async seedPermissionAndRole() {
    await this.seederService.seedPermissionAndRole();
    return 'Permissions and roles seeded successfully.';
  }
}
