import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { SubscriptionService } from './subscription.service';
import { AuthGuard } from '@nestjs/passport';

@Controller('subscription')
export class SubscriptionController {
  constructor(private readonly subscriptionService: SubscriptionService) {}

  @Get('dashboard')
  @UseGuards(AuthGuard('jwt-at'))
  getDashboard(@Req() req: { user: { id: string } }) {
    return this.subscriptionService.getDashboard(req.user.id);
  }
}
