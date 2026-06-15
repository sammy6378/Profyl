import { Controller, Post, Get, Body, Req } from '@nestjs/common';

import { BillingService } from './billing.service';
import { CouponService } from './coupon.service';
import { SubscriptionService } from '../subscription/subscription.service';

import { Plan, PaymentProvider } from '../generated/enums';

@Controller('billing')
export class BillingController {
  constructor(
    private readonly billingService: BillingService,
    private readonly couponService: CouponService,
    private readonly subscriptionService: SubscriptionService,
  ) {}

  @Post('checkout')
  async checkout(
    @Req()
    req: {
      user: { id: string };
    },

    @Body()
    body: {
      plan: Plan;
      provider: PaymentProvider;
      couponCode?: string;
      // Required for M-Pesa payments
      phoneNumber?: string;
    },
  ) {
    return this.billingService.createPayment(
      req.user.id,
      body.plan,
      body.provider,
      body.couponCode,
      body.phoneNumber,
    );
  }

  @Post('validate-coupon')
  async validateCoupon(
    @Req()
    req: {
      user: { id: string };
    },

    @Body()
    body: {
      code: string;
      plan?: Plan;
    },
  ) {
    return this.couponService.validateCoupon(body.code, req.user.id, body.plan);
  }

  @Get('history')
  async paymentHistory(@Req() req: { user: { id: string } }) {
    return this.billingService.getPaymentHistory(req.user.id);
  }

  @Get('subscription')
  async subscription(@Req() req: { user: { id: string } }) {
    return this.subscriptionService.getSubscription(req.user.id);
  }

  @Post('cancel')
  async cancel(@Req() req: { user: { id: string } }) {
    return this.subscriptionService.cancelSubscription(req.user.id);
  }
}
