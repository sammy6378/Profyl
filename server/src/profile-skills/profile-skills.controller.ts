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
import { ProfileSkillsService } from './profile-skills.service';
import {
  profileSkillSchema,
  type CreateProfileSkillDto,
} from '../../utils/validation';
import { ZodValidationPipe } from '../pipes/zod-validation.pipe';
import { Prisma } from '../generated/client';

@Controller('profile-skills')
export class ProfileSkillsController {
  constructor(private readonly profileSkillsService: ProfileSkillsService) {}

  @Post()
  @UsePipes(new ZodValidationPipe(profileSkillSchema))
  create(@Body() createProfileSkillDto: CreateProfileSkillDto) {
    return this.profileSkillsService.create(createProfileSkillDto);
  }

  @Get()
  findAll(@Query('profileId') profileId?: string) {
    return this.profileSkillsService.findAll(profileId!);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.profileSkillsService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateProfileSkillDto: Prisma.ProfileSkillUpdateInput,
  ) {
    return this.profileSkillsService.update(id, updateProfileSkillDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.profileSkillsService.remove(id);
  }
}
