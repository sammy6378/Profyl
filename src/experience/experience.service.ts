import { Injectable } from '@nestjs/common';
import { Prisma } from '../generated/client';
import { DbService } from '../db/db.service';

@Injectable()
export class ExperienceService {
  constructor(private readonly dbService: DbService) {}

  create(createExperienceDto: Prisma.ExperienceCreateInput) {
    return this.dbService.experience.create({ data: createExperienceDto });
  }

  findAll() {
    return this.dbService.experience.findMany();
  }

  findOne(id: string) {
    return this.dbService.experience.findUnique({ where: { id } });
  }

  update(id: string, updateExperienceDto: Prisma.ExperienceUpdateInput) {
    return this.dbService.experience.update({
      where: { id },
      data: updateExperienceDto,
    });
  }

  remove(id: string) {
    return this.dbService.experience.delete({ where: { id } });
  }
}
