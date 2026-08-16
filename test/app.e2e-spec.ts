import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { AppModule } from '../src/app.module';
import request from 'supertest';
import { RedisService } from '../src/redis/redis.service';

describe('AppController (E2E)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })

      .overrideProvider(RedisService)
      .useValue({
        getClient: () => ({
          get: jest.fn(),
          set: jest.fn(),
          quit: jest.fn(),
        }),
      })

      .compile();

    app = module.createNestApplication();

    await app.init();
  });

  it('check / route for get hello world!', async () => {
    const res = await request(app.getHttpServer()).get('/').expect(200);
  });

  afterAll(async () => {
    await app.close();
  });
});
