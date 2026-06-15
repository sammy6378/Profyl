import { Injectable, BadRequestException } from '@nestjs/common';
import Stripe from 'stripe';

export type StripeWebhookEvent = {
  type: string;
  data: {
    object: {
      id: string;
      [key: string]: unknown;
    };
  };
};

@Injectable()
export class StripeService {
  private stripe: InstanceType<typeof Stripe>;

  constructor() {
    this.stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
      apiVersion: '2026-05-27.dahlia',
    });
  }

  async createPaymentIntent(
    amount: number,
    currency: string,
    paymentId: string,
  ) {
    const paymentIntent = await this.stripe.paymentIntents.create({
      amount: Math.round(amount * 100),
      currency,
      metadata: {
        paymentId,
      },
    });

    if (!paymentIntent.client_secret) {
      throw new BadRequestException(
        'Stripe payment intent missing client secret',
      );
    }

    return {
      paymentIntentId: paymentIntent.id,
      clientSecret: paymentIntent.client_secret,
    };
  }

  verifyWebhook(payload: Buffer, signature: string): StripeWebhookEvent {
    try {
      return this.stripe.webhooks.constructEvent(
        payload,
        signature,
        process.env.STRIPE_WEBHOOK_SECRET!,
      ) as unknown as StripeWebhookEvent;
    } catch (error) {
      throw new BadRequestException(`Invalid Stripe signature ${error}`);
    }
  }
}
