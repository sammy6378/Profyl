import { Module } from '@nestjs/common';
import { ProfileSkillsService } from './profile-skills.service';
import { ProfileSkillsController } from './profile-skills.controller';
import { DbModule } from '../db/db.module';

@Module({
  imports: [DbModule],
  controllers: [ProfileSkillsController],
  providers: [ProfileSkillsService],
})
export class ProfileSkillsModule {}
