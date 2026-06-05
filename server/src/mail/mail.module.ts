import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MailerModule } from '@nestjs-modules/mailer';
import { EjsAdapter } from '@nestjs-modules/mailer/adapters/ejs.adapter';
import { join } from 'path';
import { MailService } from './mail.service';

@Module({
  providers: [MailService],
  exports: [MailService],
  imports: [
    ConfigModule.forRoot(),
    MailerModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const smtpPort = configService.getOrThrow<number>('SMTP_PORT');
        const smtpHost =
          configService.get<string>('SMTP_SERVER') ||
          configService.getOrThrow<string>('SMTP_HOST');
        const smtpUser = configService.getOrThrow<string>('SMTP_LOGIN');
        const smtpPass = configService.getOrThrow<string>('SMTP_PASSWORD');
        const fromEmail = configService.get<string>('SMTP_EMAIL') || smtpUser;

        return {
          transport: {
            host: smtpHost,
            port: smtpPort,
            secure: smtpPort === 465,
            requireTLS: smtpPort === 587,
            auth: {
              user: smtpUser,
              pass: smtpPass,
            },
            tls: {
              rejectUnauthorized: false, // optional: for dev, remove for prod if possible
            },
          },
          defaults: {
            from: `Profyl <${fromEmail}>`,
          },
          template: {
            dir: join(__dirname, 'templates'),
            adapter: new EjsAdapter({ inlineCssEnabled: true }),
            options: { strict: false },
          },
        };
      },
    }),
  ],
})
export class MailModule {}
