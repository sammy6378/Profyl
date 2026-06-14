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
import { ApplicationsService } from './applications.service';
import { Prisma } from '../generated/client';
import { ZodValidationPipe } from '../pipes/zod-validation.pipe';
import { applicationSchema } from '../../utils/validation';

@Controller('applications')
export class ApplicationsController {
  constructor(private readonly applicationsService: ApplicationsService) {}

  @Post()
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
