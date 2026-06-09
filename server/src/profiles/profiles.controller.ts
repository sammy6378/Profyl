import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UsePipes,
} from '@nestjs/common';
import { ProfilesService } from './profiles.service';
import { Prisma } from '../generated/client';
import { profileSchema } from '../../utils/validation';
import { ZodValidationPipe } from '../pipes/zod-validation.pipe';

@Controller('profiles')
export class ProfilesController {
  constructor(private readonly profilesService: ProfilesService) {}

  @Post()
  @UsePipes(new ZodValidationPipe(profileSchema))
  async createProfile(@Body() createProfileDto: Prisma.ProfileCreateInput) {
    return await this.profilesService.createProfile(createProfileDto);
  }

  @Get()
  async getProfiles() {
    return await this.profilesService.getProfiles();
  }

  @Get('auth/:authId')
  async getProfileByAuthId(@Param('authId') authId: string) {
    return await this.profilesService.getProfileByAuthId(authId);
  }

  @Get(':id')
  async getProfile(@Param('id') id: string) {
    return await this.profilesService.getProfile(id);
  }

  @Patch(':id')
  async updateProfile(
    @Param('id') id: string,
    @Body() updateProfileDto: Prisma.ProfileUpdateInput,
  ) {
    return await this.profilesService.updateProfile(id, updateProfileDto);
  }

  @Delete(':id')
  async deleteProfile(@Param('id') id: string) {
    return await this.profilesService.deleteProfile(id);
  }
}
