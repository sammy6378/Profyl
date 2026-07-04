import { Body, Controller, Delete, Get, Patch, Post } from '@nestjs/common';
import { TemplatesService } from './templates.service';
import { Prisma } from '../generated/client';

@Controller('templates')
export class TemplatesController {
  constructor(private readonly templatesService: TemplatesService) {}

  @Post()
  create(@Body() createTemplateDTo: Prisma.TemplateCreateInput) {
    return this.templatesService.create(createTemplateDTo)
  }

  @Get()
  getAll() {
    return this.templatesService.findAll()
  }

  @Get(':id')
  getById() {}

  @Patch(':id')
  update() {}

  @Delete(':id')
  delete() {}
}
