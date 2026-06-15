import {
  Injectable,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { DbService } from '../db/db.service';
import { Plan, SubscriptionStatus } from '../generated/enums';
import { PLAN_LIMITS } from './subscription.constants';
import { ProfilesService } from '../profiles/profiles.service';
import { Prisma } from '../generated/client';

@Injectable()
export class SubscriptionService {
  constructor(
    private readonly dbService: DbService,
    private profileService: ProfilesService,
  ) {}

  async createSubscription(subscriptionDTo: Prisma.SubscriptionCreateInput) {
    return this.dbService.subscription.create({
      data: subscriptionDTo,
    });
  }

  async getSubscription(auth_id: string) {
    return this.dbService.subscription.findUnique({
      where: { auth_id },
    });
  }

  async validateSubscription(auth_id: string) {
    const sub = await this.getSubscription(auth_id);

    if (!sub) {
      throw new ForbiddenException('Subscription not found');
    }

    if (sub.status !== SubscriptionStatus.ACTIVE) {
      throw new ForbiddenException('Subscription inactive');
    }

    if (sub.expires_at && sub.expires_at < new Date()) {
      throw new ForbiddenException('Subscription expired');
    }

    return sub;
  }

  async getPlan(auth_id: string) {
    const sub = await this.validateSubscription(auth_id);

    return sub.plan;
  }

  async getLimits(auth_id: string) {
    const plan = await this.getPlan(auth_id);

    return PLAN_LIMITS[plan];
  }

  async getUsage(auth_id: string) {
    const profile = await this.profileService.getProfileByAuthId(auth_id);

    // return zeros if no profile exists yet
    if (!profile) {
      return {
        resumes: 0,
        applications: 0,
        coverLetters: 0,
      };
    }

    const profile_id = profile.id;

    const [resumes, applications, coverLetters] = await Promise.all([
      this.dbService.resume.count({
        where: { profile_id },
      }),

      this.dbService.application.count({
        where: { profile_id },
      }),

      this.dbService.coverLetter.count({
        where: { profile_id },
      }),
    ]);

    return {
      resumes,
      applications,
      coverLetters,
    };
  }

  async canPerformAction(auth_id: string, action: string) {
    const limits = await this.getLimits(auth_id);

    const usage = await this.getUsage(auth_id);

    switch (action) {
      case 'create_resume':
        return usage.resumes < limits.resumes;

      case 'create_application':
        return usage.applications < limits.applications;

      case 'create_cover_letter':
        return usage.coverLetters < limits.coverLetters;

      default:
        return true;
    }
  }

  async hasFeature(auth_id: string, feature: string) {
    const limits = await this.getLimits(auth_id);

    return limits.features[feature as keyof typeof limits.features] ?? false;
  }

  async checkAction(auth_id: string, action: string) {
    const allowed = await this.canPerformAction(auth_id, action);

    if (!allowed) {
      throw new ForbiddenException(`Plan limit reached for ${action}`);
    }

    return true;
  }

  async checkFeature(auth_id: string, feature: string) {
    const allowed = await this.hasFeature(auth_id, feature);

    if (!allowed) {
      throw new ForbiddenException(`${feature} requires a higher plan`);
    }

    return true;
  }

  async getDashboard(auth_id: string) {
    const sub = await this.validateSubscription(auth_id);

    const usage = await this.getUsage(auth_id);

    const limits = PLAN_LIMITS[sub.plan];

    return {
      plan: sub.plan,
      status: sub.status,
      expires_at: sub.expires_at,

      usage: {
        resumes: {
          used: usage.resumes,
          limit: limits.resumes,
        },

        applications: {
          used: usage.applications,
          limit: limits.applications,
        },

        coverLetters: {
          used: usage.coverLetters,
          limit: limits.coverLetters,
        },
      },

      features: limits.features,
    };
  }

  async upgradeSubscription(auth_id: string, plan: Plan) {
    const subscription = await this.getSubscription(auth_id);

    if (!subscription) {
      throw new NotFoundException('Subscription not found');
    }

    const expiresAt = new Date();

    expiresAt.setMonth(expiresAt.getMonth() + 1);

    return this.dbService.subscription.update({
      where: {
        auth_id,
      },

      data: {
        plan,
        status: SubscriptionStatus.ACTIVE,
        started_at: new Date(),
        expires_at: expiresAt,
      },
    });
  }

  async cancelSubscription(auth_id: string) {
    return this.dbService.subscription.update({
      where: {
        auth_id,
      },

      data: {
        status: SubscriptionStatus.CANCELED,
      },
    });
  }
}
