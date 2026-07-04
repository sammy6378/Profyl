import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DbModule } from './db/db.module';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { LogModule } from './log/log.module';
import { AuthModule } from './auth/auth.module';
import { ProfilesModule } from './profiles/profiles.module';
import { ExperienceModule } from './experience/experience.module';
import { ProjectsModule } from './projects/projects.module';
import { SkillsModule } from './skills/skills.module';
import { EducationModule } from './education/education.module';
import { CertificationModule } from './certification/certification.module';
import { ResumeModule } from './resume/resume.module';
import { CoverletterModule } from './coverletter/coverletter.module';
import { ApplicationsModule } from './applications/applications.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { RolesGuard } from './auth/guards/roles.guard';
import { MailModule } from './mail/mail.module';
import { ProfileSkillsModule } from './profile-skills/profile-skills.module';
import { AtGuard } from './auth/guards/at.guard';
import { SubscriptionModule } from './subscription/subscription.module';
import { BillingModule } from './billing/billing.module';
import { TemplatesModule } from './templates/templates.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    DbModule,
    ThrottlerModule.forRoot([
      {
        name: 'short',
        ttl: 1000,
        limit: 3,
      },
      {
        name: 'long',
        ttl: 60 * 1000,
        limit: 10,
      },
    ]),
    LogModule,
    AuthModule,
    ProfilesModule,
    ExperienceModule,
    ProjectsModule,
    SkillsModule,
    EducationModule,
    CertificationModule,
    ResumeModule,
    CoverletterModule,
    ApplicationsModule,
    AnalyticsModule,
    MailModule,
    ProfileSkillsModule,
    SubscriptionModule,
    BillingModule,
    TemplatesModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: AtGuard,
    },
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
  ],
})
export class AppModule {}
