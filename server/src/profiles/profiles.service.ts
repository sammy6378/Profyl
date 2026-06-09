import { Injectable } from '@nestjs/common';
import { Prisma } from '../generated/client';
import { DbService } from '../db/db.service';

@Injectable()
export class ProfilesService {
  constructor(private readonly dbService: DbService) {}

  createProfile(createProfileDto: Prisma.ProfileCreateInput) {
    return this.dbService.profile.create({ data: createProfileDto });
  }

  getProfiles() {
    return this.dbService.profile.findMany();
  }

  getProfileByAuthId(authId: string) {
    if (!authId) {
      return null;
    }
    const profile = this.dbService.profile.findUnique({
      where: {
        auth_id: authId,
      },
    });

    return profile ?? null;
  }

  getProfile(id: string) {
    return this.dbService.profile.findUnique({
      where: {
        id,
      },
    });
  }

  updateProfile(id: string, updateProfileDto: Prisma.ProfileUpdateInput) {
    return this.dbService.profile.update({
      where: {
        id,
      },
      data: updateProfileDto,
    });
  }

  deleteProfile(id: string) {
    return this.dbService.profile.delete({
      where: {
        id,
      },
    });
  }
}
