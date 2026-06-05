import { Injectable } from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer';
import { sendEmailDto } from '../../@types/mail';

@Injectable()
export class MailService {
  constructor(private readonly mailer: MailerService) {}

  async sendEmail({
    recipients,
    subject,
    template,
    context,
    html,
    text,
  }: sendEmailDto) {
    const mailOptions: {
      to: string | string[];
      subject: string;
      template?: string;
      context?: Record<string, any>;
      html?: string;
      text?: string;
    } = {
      to: recipients,
      subject,
    };

    if (template) {
      mailOptions.template = template;
      mailOptions.context = context ?? {};
    }

    if (html) {
      mailOptions.html = html;
    }

    if (text) {
      mailOptions.text = text;
    }

    await this.mailer.sendMail(mailOptions);
  }
}
