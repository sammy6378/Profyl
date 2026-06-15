import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { DbService } from '../db/db.service';
import { CouponType, Plan } from '../generated/enums';

@Injectable()
export class CouponService {
  constructor(private readonly dbService: DbService) {}

  async validateCoupon(code: string, auth_id: string, plan?: Plan) {
    const coupon = await this.dbService.coupon.findUnique({
      where: {
        code: code.toUpperCase(),
      },
    });

    if (!coupon) {
      throw new NotFoundException('Invalid coupon code');
    }

    if (!coupon.active) {
      throw new BadRequestException('Coupon inactive');
    }

    if (coupon.expires_at && coupon.expires_at < new Date()) {
      throw new BadRequestException('Coupon expired');
    }

    if (
      coupon.max_redemptions &&
      coupon.redemption_count >= coupon.max_redemptions
    ) {
      throw new BadRequestException('Coupon fully redeemed');
    }

    // Check plan restriction
    if (coupon.allowed_plan && plan && coupon.allowed_plan !== plan) {
      throw new BadRequestException(
        `Coupon is only valid for the ${coupon.allowed_plan} plan`,
      );
    }

    // Check first-time-only restriction
    if (coupon.first_time_only) {
      const previousPayment = await this.dbService.payment.findFirst({
        where: { auth_id },
      });
      if (previousPayment) {
        throw new BadRequestException(
          'Coupon is only valid for first-time purchases',
        );
      }
    }

    const usage = await this.dbService.couponUsage.findFirst({
      where: {
        auth_id,
        coupon_id: coupon.id,
      },
    });

    if (usage) {
      throw new BadRequestException('Coupon already used');
    }

    return coupon;
  }

  async useCoupon(code: string, auth_id: string) {
    const coupon = await this.dbService.coupon.findUnique({
      where: { code: code.toUpperCase() },
    });

    if (!coupon) return null;

    await this.dbService.couponUsage.create({
      data: {
        auth_id,
        coupon_id: coupon.id,
      },
    });

    await this.dbService.coupon.update({
      where: { id: coupon.id },
      data: { redemption_count: { increment: 1 } },
    });

    return {
      valid: true,
      code: coupon.code,
      type: coupon.type,
      value: coupon.value,
    };
  }

  async calculateDiscount(
    amount: number,
    couponCode: string,
    auth_id: string,
    plan?: Plan,
  ) {
    const coupon = await this.validateCoupon(couponCode, auth_id, plan);

    let discount = 0;
    if (coupon.type === CouponType.PERCENTAGE) {
      discount = (amount * coupon.value) / 100;
    } else if (coupon.type === CouponType.FIXED) {
      discount = coupon.value;
    }

    return {
      discount: Number(discount.toFixed(2)),
      finalAmount: Math.max(0, amount - discount),
      coupon,
    };
  }

  async createCoupon(data: {
    code: string;
    type: CouponType;
    value: number;
    max_redemptions?: number;
    expires_at?: Date;
    first_time_only?: boolean;
    allowed_plan?: Plan;
  }) {
    if (data.type === CouponType.PERCENTAGE) {
      if (data.value <= 0 || data.value > 100) {
        throw new BadRequestException(
          'Percentage coupon must be between 1 and 100',
        );
      }
    }

    if (data.type === CouponType.FIXED && data.value <= 0) {
      throw new BadRequestException(
        'Fixed coupon value must be greater than 0',
      );
    }

    return this.dbService.coupon.create({
      data: {
        code: data.code.toUpperCase(),
        type: data.type,
        value: data.value,
        max_redemptions: data.max_redemptions,
        expires_at: data.expires_at,
        first_time_only: data.first_time_only ?? false,
        allowed_plan: data.allowed_plan,
      },
    });
  }
}
