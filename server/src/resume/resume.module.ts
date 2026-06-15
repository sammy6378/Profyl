import { Module } from '@nestjs/common';
import { ResumeService } from './resume.service';
import { ResumeController } from './resume.controller';
import { DbModule } from '../db/db.module';
import { SubscriptionService } from '../subscription/subscription.service';
import { SubscriptionModule } from '../subscription/subscription.module';
import { ProfilesModule } from '../profiles/profiles.module';
import { ProfilesService } from '../profiles/profiles.service';

@Module({
  imports: [DbModule, SubscriptionModule, ProfilesModule],
  controllers: [ResumeController],
  providers: [ResumeService, SubscriptionService, ProfilesService],
})
export class ResumeModule {}
