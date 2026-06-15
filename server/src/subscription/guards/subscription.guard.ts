import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { SubscriptionService } from '../subscription.service';
import {
  REQUIRED_ACTION,
  REQUIRED_FEATURE,
} from '../decorators/subscription.decorator';

@Injectable()
export class SubscriptionGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly subscriptionService: SubscriptionService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context
      .switchToHttp()
      .getRequest<{ user: { id: string } }>();

    const auth_id: string = request.user?.id;

    if (!auth_id) {
      throw new ForbiddenException('Unauthorized');
    }

    const action = this.reflector.get<string>(
      REQUIRED_ACTION,
      context.getHandler(),
    );

    const feature = this.reflector.get<string>(
      REQUIRED_FEATURE,
      context.getHandler(),
    );

    if (action) {
      await this.subscriptionService.checkAction(auth_id, action);
    }

    if (feature) {
      await this.subscriptionService.checkFeature(auth_id, feature);
    }

    return true;
  }
}
