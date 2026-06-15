import { Injectable, BadRequestException } from '@nestjs/common';

import { DbService } from '../db/db.service';

import { StripeService } from './stripe.service';
import { MpesaService } from './mpesa.service';
import { CouponService } from './coupon.service';

import { Plan, PaymentProvider, PaymentStatus } from '../generated/enums';

@Injectable()
export class BillingService {
  constructor(
    private readonly dbService: DbService,
    private readonly stripeService: StripeService,
    private readonly mpesaService: MpesaService,
    private readonly couponService: CouponService,
  ) {}

  private getPlanPrice(plan: Plan): number {
    const prices: Record<Plan, number> = {
      [Plan.FREE]: 0,
      [Plan.PRO]: 9,
      [Plan.ENTERPRISE]: 19,
    };

    return prices[plan];
  }

  async createPayment(
    auth_id: string,
    plan: Plan,
    provider: PaymentProvider,
    couponCode?: string,
    phoneNumber?: string,
  ) {
    if (plan === Plan.FREE) {
      throw new BadRequestException('Cannot checkout free plan');
    }

    if (provider === PaymentProvider.MPESA && !phoneNumber) {
      throw new BadRequestException(
        'Phone number is required for M-Pesa payments',
      );
    }

    const baseAmount = this.getPlanPrice(plan);

    // Use CouponService.calculateDiscount so both PERCENTAGE and FIXED types are handled
    let amount = baseAmount;
    if (couponCode) {
      const { finalAmount } = await this.couponService.calculateDiscount(
        baseAmount,
        couponCode,
        auth_id,
        plan,
      );
      amount = finalAmount;
    }

    if (amount <= 0) {
      throw new BadRequestException(
        'Coupon cannot reduce the payment amount to zero',
      );
    }

    // M-Pesa transacts in KES; Stripe in USD
    const currency = provider === PaymentProvider.MPESA ? 'KES' : 'USD';

    const payment = await this.dbService.payment.create({
      data: {
        auth_id,
        plan,
        amount,
        currency,
        provider,
        status: PaymentStatus.PENDING,
        ...(phoneNumber && { phone_number: phoneNumber }),
      },
    });

    switch (provider) {
      case PaymentProvider.STRIPE: {
        const { paymentIntentId, clientSecret } =
          await this.stripeService.createPaymentIntent(
            amount,
            'USD',
            payment.id,
          );

        await this.dbService.payment.update({
          where: { id: payment.id },
          data: { provider_reference: paymentIntentId },
        });

        if (couponCode) {
          await this.couponService.useCoupon(couponCode, auth_id);
        }

        return {
          payment_id: payment.id,
          provider_reference: paymentIntentId,
          client_secret: clientSecret,
        };
      }

      case PaymentProvider.MPESA: {
        const { checkoutRequestId, merchantRequestId, responseCode } =
          await this.mpesaService.stkPush(amount, phoneNumber!, payment.id);

        await this.dbService.payment.update({
          where: { id: payment.id },
          data: {
            checkout_request_id: checkoutRequestId,
            merchant_reference: merchantRequestId,
          },
        });

        if (couponCode) {
          await this.couponService.useCoupon(couponCode, auth_id);
        }

        return {
          payment_id: payment.id,
          checkout_request_id: checkoutRequestId,
          response_code: responseCode,
        };
      }

      default:
        throw new BadRequestException('Unsupported provider');
    }
  }

  async updatePaymentStatus(
    reference: string,
    status: PaymentStatus,
    isCheckoutRequestId = false,
  ) {
    if (isCheckoutRequestId) {
      const payment = await this.dbService.payment.findFirst({
        where: { checkout_request_id: reference },
      });

      if (!payment) {
        return null;
      }

      return this.dbService.payment.update({
        where: { id: payment.id },
        data: { status },
      });
    }

    const payment = await this.dbService.payment.findFirst({
      where: { provider_reference: reference },
    });

    if (!payment) {
      return null;
    }

    return this.dbService.payment.update({
      where: { id: payment.id },
      data: { status },
    });
  }

  async getPaymentHistory(auth_id: string) {
    return this.dbService.payment.findMany({
      where: { auth_id },
      orderBy: { created_at: 'desc' },
    });
  }

  async getPaymentByReference(providerReference: string) {
    return this.dbService.payment.findFirst({
      where: { provider_reference: providerReference },
    });
  }

  async getPaymentByCheckoutRequestId(checkoutRequestId: string) {
    return this.dbService.payment.findFirst({
      where: { checkout_request_id: checkoutRequestId },
    });
  }
}
