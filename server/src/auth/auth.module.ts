import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtModule } from '@nestjs/jwt';
import { AtStrategy } from './strategies/at.strategy';
import { DbModule } from '../db/db.module';
import { MailService } from '../mail/mail.service';

@Module({
  imports: [
    DbModule,
    JwtModule.register({
      global: true,
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, MailService, AtStrategy],
})
export class AuthModule {}
