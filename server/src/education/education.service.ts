import { Injectable } from '@nestjs/common';
import { Prisma } from '../generated/client';
import { DbService } from '../db/db.service';

@Injectable()
export class EducationService {
  constructor(private readonly dbService: DbService) {}

  async create(createEducationDto: Prisma.EducationCreateInput) {
    return await this.dbService.education.create({
      data: createEducationDto,
    });
  }

  async findAll(userId: string) {
    if (userId) {
      return await this.dbService.education.findMany({
        where: { profile_id: userId },
      });
    }
    return await this.dbService.education.findMany();
  }

  async findOne(id: string) {
    return await this.dbService.education.findUnique({
      where: { id },
    });
  }

  async update(id: string, updateEducationDto: Prisma.EducationUpdateInput) {
    return await this.dbService.education.update({
      where: { id },
      data: updateEducationDto,
    });
  }

  async remove(id: string) {
    return await this.dbService.education.delete({
      where: { id },
    });
  }
}
