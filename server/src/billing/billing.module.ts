import { Module } from '@nestjs/common';
import { BillingController } from './billing.controller';
import { BillingService } from './billing.service';
import { CouponService } from './coupon.service';
import { MpesaService } from './mpesa.service';
import { StripeService } from './stripe.service';
import { SubscriptionService } from '../subscription/subscription.service';
import { WebhookController } from './webhook.controller';
import { DbModule } from '../db/db.module';
import { ProfilesModule } from '../profiles/profiles.module';
import { ProfilesService } from '../profiles/profiles.service';

@Module({
  imports: [DbModule, ProfilesModule],
  controllers: [BillingController, WebhookController],
  providers: [
    BillingService,
    CouponService,
    MpesaService,
    StripeService,
    SubscriptionService,
    ProfilesService,
  ],
  exports: [BillingService, SubscriptionService],
})
export class BillingModule {}
