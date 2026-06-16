import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UsePipes,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApplicationsService } from './applications.service';
import { Prisma } from '../generated/client';
import { ZodValidationPipe } from '../pipes/zod-validation.pipe';
import { applicationSchema } from '../../utils/validation';
import { AuthGuard } from '@nestjs/passport';
import { SubscriptionGuard } from '../subscription/guards/subscription.guard';
import { RequireSubscriptionAction } from '../subscription/decorators/subscription.decorator';

@Controller('applications')
export class ApplicationsController {
  constructor(private readonly applicationsService: ApplicationsService) {}

  @Post()
  @UseGuards(AuthGuard('jwt-at'), SubscriptionGuard)
  @RequireSubscriptionAction('create_application')
  @UsePipes(new ZodValidationPipe(applicationSchema))
  create(@Body() createApplicationDto: Prisma.ApplicationCreateInput) {
    return this.applicationsService.create(createApplicationDto);
  }

  @Get()
  findAll(@Query('profileId') profileId?: string) {
    return this.applicationsService.findAll(profileId!);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.applicationsService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateApplicationDto: Prisma.ApplicationUpdateInput,
  ) {
    return this.applicationsService.update(id, updateApplicationDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.applicationsService.remove(id);
  }
}
