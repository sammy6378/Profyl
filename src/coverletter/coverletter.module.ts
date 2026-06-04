import { Module } from '@nestjs/common';
import { CoverletterService } from './coverletter.service';
import { CoverletterController } from './coverletter.controller';
import { DbModule } from '../db/db.module';

@Module({
  imports: [DbModule],
  controllers: [CoverletterController],
  providers: [CoverletterService],
})
export class CoverletterModule {}
