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
import { CertificationService } from './certification.service';
import { Prisma } from '../generated/client';
import { certificationSchema } from '../../utils/validation';
import { ZodValidationPipe } from '../pipes/zod-validation.pipe';

@Controller('certification')
export class CertificationController {
  constructor(private readonly certificationService: CertificationService) {}

  @Post()
  @UsePipes(new ZodValidationPipe(certificationSchema))
  create(@Body() createCertificationDto: Prisma.certificationsCreateInput) {
    return this.certificationService.create(createCertificationDto);
  }

  @Get()
  findAll(@Query('profileId') profileId?: string) {
    return this.certificationService.findAll(profileId!);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.certificationService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateCertificationDto: Prisma.certificationsUpdateInput,
  ) {
    return this.certificationService.update(id, updateCertificationDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.certificationService.remove(id);
  }
}
