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
import { CoverletterService } from './coverletter.service';
import { Prisma } from '../generated/client';
import { coverLetterSchema } from '../../utils/validation';
import { ZodValidationPipe } from '../pipes/zod-validation.pipe';
import { Public } from '../auth/decorators/public.decorator';
import { AuthGuard } from '@nestjs/passport';
import { SubscriptionGuard } from '../subscription/guards/subscription.guard';
import { RequireSubscriptionAction } from '../subscription/decorators/subscription.decorator';

@Controller('coverletter')
export class CoverletterController {
  constructor(private readonly coverletterService: CoverletterService) {}

  @Post()
  @UseGuards(AuthGuard('jwt-at'), SubscriptionGuard)
  @RequireSubscriptionAction('create_cover_letter')
  @UsePipes(new ZodValidationPipe(coverLetterSchema))
  create(@Body() createCoverletterDto: Prisma.CoverLetterCreateInput) {
    return this.coverletterService.create(createCoverletterDto);
  }

  @Get()
  findAll(@Query('profileId') profileId?: string) {
    return this.coverletterService.findAll(profileId!);
  }

  @Get(':slug')
  @Public()
  getPublicCoverLetter(@Param('slug') slug: string) {
    return this.coverletterService.findOne(slug);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.coverletterService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateCoverletterDto: Prisma.CoverLetterUpdateInput,
  ) {
    return this.coverletterService.update(id, updateCoverletterDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.coverletterService.remove(id);
  }
}
