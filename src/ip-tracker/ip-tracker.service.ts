import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IpRecord } from './entities/ip-record.entity';
import { Repository } from 'typeorm';

@Injectable()
export class IpTrackerService {
  private readonly MAX_REQUESTS = 5;
  private readonly WINDOW_MINUTES = 1;
  private readonly BLOCK_MINUTES = 1;

  constructor(
    @InjectRepository(IpRecord)
    private readonly ipRepository: Repository<IpRecord>,
  ) {}

  async track(ip: string) {
    const nowTime = new Date();

    const record = await this.ipRepository.findOne({ where: { ip } });

    if (!record) {
      const newRecord = this.ipRepository.create({
        ip,
        requestCount: 1,
        windowStart: nowTime,
        isBlocked: false,
        blockUntil: null,
      });
      await this.ipRepository.save(newRecord);

      console.log(`first request sent by [${ip}]`);
      return;
    }

    if (record.isBlocked && record.blockUntil && nowTime < record.blockUntil) {
      throw new HttpException(
        {
          statusCode: HttpStatus.TOO_MANY_REQUESTS,
          error: 'Too Many Requests',
          message: `you are limited for ${this.BLOCK_MINUTES} minute`,
        },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    const windowEnd = new Date(
      record.windowStart.getTime() + this.WINDOW_MINUTES * 60 * 1000,
    );
    console.log(windowEnd.toString());

    if (nowTime > windowEnd) {
      record.requestCount = 1;
      record.windowStart = nowTime;
      record.isBlocked = false;
      record.blockUntil = null;
    } else {
      if (record.requestCount >= this.MAX_REQUESTS) {
        record.isBlocked = true;
        record.blockUntil = new Date(
          nowTime.getTime() + this.BLOCK_MINUTES * 60 * 1000,
        );
      } else {
        record.requestCount += 1;
      }
    }
    await this.ipRepository.save(record);
    if (record.isBlocked) {
      throw new HttpException(
        {
          statusCode: HttpStatus.TOO_MANY_REQUESTS,
          error: 'Too Many Requests',
          message: `you are limited for ${this.BLOCK_MINUTES} minute`,
        },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
  }
}
