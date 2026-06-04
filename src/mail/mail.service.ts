import { Injectable } from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer';
import { sendEmailDto } from '../../@types/mail';

@Injectable()
export class MailService {
  constructor(private readonly mailer: MailerService) {}

  async sendEmail({ recipients, subject, template, context }: sendEmailDto) {
    await this.mailer.sendMail({
      to: recipients,
      subject: subject,
      template: template,
      context: context,
    });
  }
}
