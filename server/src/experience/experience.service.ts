import { Injectable } from '@nestjs/common';
import { Prisma } from '../generated/client';
import { DbService } from '../db/db.service';

@Injectable()
export class ExperienceService {
  constructor(private readonly dbService: DbService) {}

  async create(createExperienceDto: Prisma.ExperienceCreateInput) {
    return await this.dbService.experience.create({
      data: createExperienceDto,
    });
  }

  async findAll(userId: string) {
    if (userId) {
      return await this.dbService.experience.findMany({
        where: { profile_id: userId },
      });
    }
    return this.dbService.experience.findMany();
  }

  async findOne(id: string) {
    return await this.dbService.experience.findUnique({ where: { id } });
  }

  async update(id: string, updateExperienceDto: Prisma.ExperienceUpdateInput) {
    return await this.dbService.experience.update({
      where: { id },
      data: updateExperienceDto,
    });
  }

  async remove(id: string) {
    return await this.dbService.experience.delete({ where: { id } });
  }
}
