import { Injectable } from '@nestjs/common';
import { DbService } from '../db/db.service';
import { Prisma } from '../generated/client';

@Injectable()
export class ApplicationsService {
  constructor(private readonly dbService: DbService) {}

  async create(createApplicationDto: Prisma.ApplicationCreateInput) {
    return await this.dbService.application.create({
      data: createApplicationDto,
    });
  }

  async findAll(userId: string) {
    if (userId) {
      return await this.dbService.application.findMany({
        where: { profile_id: userId },
      });
    }
    return await this.dbService.application.findMany();
  }

  async findOne(id: string) {
    return await this.dbService.application.findUnique({
      where: { id },
    });
  }

  async update(
    id: string,
    updateApplicationDto: Prisma.ApplicationUpdateInput,
  ) {
    return await this.dbService.application.update({
      where: { id },
      data: updateApplicationDto,
    });
  }

  async remove(id: string) {
    return await this.dbService.application.delete({
      where: { id },
    });
  }
}
