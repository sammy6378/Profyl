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
import { SkillsService } from './skills.service';
import { Prisma } from '../generated/client';
import { skillSchema } from '../../utils/validation';
import { ZodValidationPipe } from '../pipes/zod-validation.pipe';

@Controller('skills')
export class SkillsController {
  constructor(private readonly skillsService: SkillsService) {}

  @Post()
  @UsePipes(new ZodValidationPipe(skillSchema))
  create(@Body() createSkillDto: Prisma.SkillCreateInput) {
    return this.skillsService.create(createSkillDto);
  }

  @Get()
  findAll() {
    return this.skillsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.skillsService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateSkillDto: Prisma.SkillUpdateInput,
  ) {
    return this.skillsService.update(id, updateSkillDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.skillsService.remove(id);
  }
}
