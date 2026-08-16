import { Injectable } from '@nestjs/common';
import { CleanupJob } from './jobs/cleanup.job';
import { Cron, CronExpression, Interval, Timeout } from '@nestjs/schedule';

@Injectable()
export class TasksService {
  constructor(private readonly cleanupJob: CleanupJob) {}

  //   @Cron('* * * * * *') // sec min day monthdays mon weekdays
  //   @Timeout(5000) // will run only once after 5 sec
  //   @Interval(3000) // runs every 3 sec
  @Cron(CronExpression.EVERY_12_HOURS)
  cleanOtpData() {
    this.cleanupJob.cleanIptracker();
  }
}
