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
import { ResumeService } from './resume.service';
import { Prisma } from '../generated/client';
import { ZodValidationPipe } from '../pipes/zod-validation.pipe';
import { resumeSchema } from '../../utils/validation';
import { Public } from '../auth/decorators/public.decorator';
import { AuthGuard } from '@nestjs/passport';
import { SubscriptionGuard } from '../subscription/guards/subscription.guard';
import { RequireSubscriptionAction } from '../subscription/decorators/subscription.decorator';

@Controller('resume')
export class ResumeController {
  constructor(private readonly resumeService: ResumeService) {}

  @Post()
  @UseGuards(AuthGuard('jwt-at'), SubscriptionGuard)
  @RequireSubscriptionAction('create_resume')
  @UsePipes(new ZodValidationPipe(resumeSchema))
  create(@Body() createResumeDto: Prisma.ResumeCreateInput) {
    return this.resumeService.create(createResumeDto);
  }

  @Get()
  findAll(@Query('profileId') profileId?: string) {
    return this.resumeService.findAll(profileId!);
  }

  @Get('public/:slug')
  @Public()
  getPublicResume(@Param('slug') slug: string) {
    return this.resumeService.getPublicResume(slug);
  }

  @Get(':id/profile')
  @Public()
  getProfileViaResume(@Param('id') id: string) {
    return this.resumeService.getProfileViaResume(id);
  }

  @Get(':id/with-items')
  getResumeWithItems(@Param('id') id: string) {
    return this.resumeService.getResumeWithItems(id);
  }

  @Patch(':id/items')
  updateResumeItems(
    @Param('id') id: string,
    @Body()
    payload: {
      experience?: { id: string; order: number }[];
      education?: { id: string; order: number }[];
      projects?: { id: string; order: number }[];
      skills?: { id: string; order: number }[];
      certifications?: { id: string; order: number }[];
    },
  ) {
    return this.resumeService.updateResumeItems(id, payload);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.resumeService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateResumeDto: Prisma.ResumeUpdateInput,
  ) {
    return this.resumeService.update(id, updateResumeDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.resumeService.remove(id);
  }
}
