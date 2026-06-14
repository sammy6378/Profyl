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
} from '@nestjs/common';
import { ExperienceService } from './experience.service';
import { Prisma } from '../generated/client';
import { experienceSchema } from '../../utils/validation';
import { ZodValidationPipe } from '../pipes/zod-validation.pipe';

@Controller('experience')
export class ExperienceController {
  constructor(private readonly experienceService: ExperienceService) {}

  @Post()
  @UsePipes(new ZodValidationPipe(experienceSchema))
  create(@Body() createExperienceDto: Prisma.ExperienceCreateInput) {
    return this.experienceService.create(createExperienceDto);
  }

  @Get()
  findAll(@Query('profileId') profileId?: string) {
    return this.experienceService.findAll(profileId!);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.experienceService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateExperienceDto: Prisma.ExperienceUpdateInput,
  ) {
    return this.experienceService.update(id, updateExperienceDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.experienceService.remove(id);
  }
}
