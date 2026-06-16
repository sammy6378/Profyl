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

  private convertUsdToKes(amountUsd: number): number {
    const exchangeRate = Number(process.env.MPESA_KES_PER_USD);

    if (!exchangeRate || Number.isNaN(exchangeRate) || exchangeRate <= 0) {
      throw new BadRequestException(
        'MPESA_KES_PER_USD is not configured for M-Pesa checkout',
      );
    }

    return Math.round(amountUsd * exchangeRate);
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

    let amount = this.getPlanPrice(plan);

    if (couponCode) {
      const { finalAmount } = await this.couponService.calculateDiscount(
        amount,
        couponCode,
        auth_id,
        plan,
      );

      amount = finalAmount;
    }

    if (amount <= 0) {
      throw new BadRequestException('Coupon cannot reduce amount to zero');
    }

    switch (provider) {
      case PaymentProvider.STRIPE: {
        const payment = await this.dbService.payment.create({
          data: {
            auth_id,
            plan,
            amount,
            currency: 'USD',
            provider,
            status: PaymentStatus.PENDING,
          },
        });

        try {
          const { paymentIntentId, clientSecret } =
            await this.stripeService.createPaymentIntent(
              amount,
              'USD',
              payment.id,
            );

          await this.dbService.payment.update({
            where: { id: payment.id },
            data: {
              provider_reference: paymentIntentId,
            },
          });

          return {
            payment_id: payment.id,
            provider_reference: paymentIntentId,
            client_secret: clientSecret,
          };
        } catch (error) {
          await this.dbService.payment.delete({
            where: { id: payment.id },
          });
          throw error;
        }
      }

      case PaymentProvider.MPESA: {
        const kesAmount = this.convertUsdToKes(amount);

        const payment = await this.dbService.payment.create({
          data: {
            auth_id,
            plan,
            amount: kesAmount,
            currency: 'KES',
            provider,
            status: PaymentStatus.PENDING,
            phone_number: phoneNumber,
          },
        });

        try {
          const { checkoutRequestId, merchantRequestId, responseCode } =
            await this.mpesaService.stkPush(
              kesAmount,
              phoneNumber!,
              payment.id,
            );

          await this.dbService.payment.update({
            where: { id: payment.id },
            data: {
              checkout_request_id: checkoutRequestId,
              merchant_reference: merchantRequestId,
            },
          });

          return {
            payment_id: payment.id,
            checkout_request_id: checkoutRequestId,
            response_code: responseCode,
          };
        } catch (error) {
          await this.dbService.payment.delete({
            where: { id: payment.id },
          });
          throw error;
        }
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
