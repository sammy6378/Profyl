import { Module } from '@nestjs/common';
import { ApplicationsService } from './applications.service';
import { ApplicationsController } from './applications.controller';
import { DbModule } from '../db/db.module';
import { SubscriptionService } from '../subscription/subscription.service';
import { ProfilesService } from '../profiles/profiles.service';

@Module({
  imports: [DbModule],
  controllers: [ApplicationsController],
  providers: [ApplicationsService, SubscriptionService, ProfilesService],
})
export class ApplicationsModule {}
