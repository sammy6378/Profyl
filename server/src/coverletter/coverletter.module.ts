import { Module } from '@nestjs/common';
import { CoverletterService } from './coverletter.service';
import { CoverletterController } from './coverletter.controller';
import { DbModule } from '../db/db.module';
import { SubscriptionService } from '../subscription/subscription.service';
import { ProfilesService } from '../profiles/profiles.service';

@Module({
  imports: [DbModule],
  controllers: [CoverletterController],
  providers: [CoverletterService, SubscriptionService, ProfilesService],
})
export class CoverletterModule {}
