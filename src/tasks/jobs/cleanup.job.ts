import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IpRecord } from '../../ip-tracker/entities/ip-record.entity';
import { Repository } from 'typeorm';

@Injectable()
export class CleanupJob {
  constructor(
    @InjectRepository(IpRecord)
    private readonly ipRepository: Repository<IpRecord>,
  ) {}
  async cleanIptracker() {
    const records = await this.ipRepository.find();
    let isDeletedRecord = false;
    let deletedRecord = '';
    for (const record of records) {
      if (record.blockUntil?.getTime() < new Date().getTime()) {
        isDeletedRecord = true;
        deletedRecord += record.id + ', ';
        await this.ipRepository.delete({ id: record.id });
      }
    }
    if (isDeletedRecord)
      console.log(`records: ${deletedRecord} deleted successfully`);
  }
}
