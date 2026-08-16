import { Process, Processor } from '@nestjs/bull';
import { Job } from 'bull';

@Processor('sms-queue')
export class SmsProcessor {
  @Process('send-sms')
  async handleSend(job: Job<{ mobile: string; message: string }>) {
    console.log(
      `sending 💬sms to ${job.data.mobile} with messsage: "${job.data.message}"`,
    );

    // if (Math.random() < 0.5) {
    //   console.log('SMS sending failed⛔ retrying...');
    //   throw new Error('SMS service error');
    // }
    console.log('SMS sent successfully✅');
    return true;
  }
}
