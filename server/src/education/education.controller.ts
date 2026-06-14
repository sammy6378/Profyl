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
import { EducationService } from './education.service';
import { Prisma } from '../generated/client';
import { ZodValidationPipe } from '../pipes/zod-validation.pipe';
import { educationSchema } from '../../utils/validation';

@Controller('education')
export class EducationController {
  constructor(private readonly educationService: EducationService) {}

  @Post()
  @UsePipes(new ZodValidationPipe(educationSchema))
  create(@Body() createEducationDto: Prisma.EducationCreateInput) {
    return this.educationService.create(createEducationDto);
  }

  @Get()
  findAll(@Query('profileId') profileId?: string) {
    return this.educationService.findAll(profileId!);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.educationService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateEducationDto: Prisma.EducationUpdateInput,
  ) {
    return this.educationService.update(id, updateEducationDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.educationService.remove(id);
  }
}
