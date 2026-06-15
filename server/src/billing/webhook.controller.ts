import {
  BadRequestException,
  Body,
  Controller,
  Headers,
  Post,
  RawBody,
} from '@nestjs/common';
import { StripeService } from './stripe.service';
import { BillingService } from './billing.service';
import { SubscriptionService } from '../subscription/subscription.service';
import { PaymentStatus } from '../generated/enums';

type MpesaWebhookBody = {
  Body?: {
    stkCallback?: {
      MerchantRequestID?: string;
      CheckoutRequestID?: string;
      ResultCode?: number;
      ResultDesc?: string;
    };
  };
};

@Controller('webhooks')
export class WebhookController {
  constructor(
    private readonly stripeService: StripeService,
    private readonly billingService: BillingService,
    private readonly subscriptionService: SubscriptionService,
  ) {}

  @Post('stripe')
  async handleStripeWebhook(
    @RawBody() rawBody: Buffer | undefined,
    @Headers('stripe-signature') signature: string,
  ) {
    if (!rawBody) {
      throw new BadRequestException('Missing Stripe raw body');
    }

    const event = this.stripeService.verifyWebhook(rawBody, signature);

    switch (event.type) {
      case 'payment_intent.succeeded': {
        const paymentIntent = event.data.object;

        const payment = await this.billingService.getPaymentByReference(
          paymentIntent.id,
        );

        if (!payment) {
          return { received: true };
        }

        await this.billingService.updatePaymentStatus(
          paymentIntent.id,
          PaymentStatus.SUCCESS,
        );

        await this.subscriptionService.upgradeSubscription(
          payment.auth_id,
          payment.plan,
        );

        break;
      }

      case 'payment_intent.payment_failed': {
        const paymentIntent = event.data.object;

        await this.billingService.updatePaymentStatus(
          paymentIntent.id,
          PaymentStatus.FAILED,
        );

        break;
      }
    }

    return { received: true };
  }

  @Post('mpesa')
  async handleMpesaWebhook(@Body() body: MpesaWebhookBody) {
    const stkCallback = body.Body?.stkCallback;
    const checkoutRequestId = stkCallback?.CheckoutRequestID;

    if (!checkoutRequestId) {
      return { ResultCode: 0, ResultDesc: 'Accepted' };
    }

    // Look up by checkout_request_id, not provider_reference
    const payment =
      await this.billingService.getPaymentByCheckoutRequestId(
        checkoutRequestId,
      );

    if (!payment) {
      return { ResultCode: 0, ResultDesc: 'Accepted' };
    }

    if (stkCallback?.ResultCode === 0) {
      await this.billingService.updatePaymentStatus(
        checkoutRequestId,
        PaymentStatus.SUCCESS,
        true, // isCheckoutRequestId
      );

      await this.subscriptionService.upgradeSubscription(
        payment.auth_id,
        payment.plan,
      );
    } else {
      await this.billingService.updatePaymentStatus(
        checkoutRequestId,
        PaymentStatus.FAILED,
        true, // isCheckoutRequestId
      );
    }

    return { ResultCode: 0, ResultDesc: 'Accepted' };
  }
}
