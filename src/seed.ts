import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { SeederService } from './seeder/seeder.service';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);

  const seeder = app.get(SeederService);
  await seeder.seedPermissionAndRole();

  await app.close();
}
bootstrap()
  .then(() => {
    console.log('✅ Permissions and roles seeded successfully.');
  })
  .catch((err) => {
    console.log('❌ Failed to seed permissions and roles.', err);
  });
