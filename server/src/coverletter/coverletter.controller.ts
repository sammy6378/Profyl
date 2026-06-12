import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UsePipes,
} from '@nestjs/common';
import { CoverletterService } from './coverletter.service';
import { Prisma } from '../generated/client';
import { coverLetterSchema } from '../../utils/validation';
import { ZodValidationPipe } from '../pipes/zod-validation.pipe';
import { Public } from '../auth/decorators/public.decorator';

@Controller('coverletter')
export class CoverletterController {
  constructor(private readonly coverletterService: CoverletterService) {}

  @Post()
  @UsePipes(new ZodValidationPipe(coverLetterSchema))
  create(@Body() createCoverletterDto: Prisma.CoverLetterCreateInput) {
    return this.coverletterService.create(createCoverletterDto);
  }

  @Get()
  findAll() {
    return this.coverletterService.findAll();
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
