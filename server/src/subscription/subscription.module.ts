import { Module } from '@nestjs/common';
import { SubscriptionService } from './subscription.service';
import { SubscriptionController } from './subscription.controller';
import { DbModule } from '../db/db.module';
import { ProfilesService } from '../profiles/profiles.service';

@Module({
  imports: [DbModule],
  controllers: [SubscriptionController],
  providers: [SubscriptionService, ProfilesService],
})
export class SubscriptionModule {}
