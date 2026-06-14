import { Injectable } from '@nestjs/common';
import { Prisma } from '../generated/client';
import { DbService } from '../db/db.service';

@Injectable()
export class ProjectsService {
  constructor(private readonly dbService: DbService) {}

  async create(createProjectDto: Prisma.ProjectCreateInput) {
    return await this.dbService.project.create({
      data: createProjectDto,
    });
  }

  async findAll(userId: string) {
    if (userId) {
      return await this.dbService.project.findMany({
        where: { profile_id: userId },
      });
    }
    return await this.dbService.project.findMany();
  }

  async findOne(id: string) {
    return await this.dbService.project.findUnique({
      where: { id },
    });
  }

  async update(id: string, updateProjectDto: Prisma.ProjectUpdateInput) {
    return await this.dbService.project.update({
      where: { id },
      data: updateProjectDto,
    });
  }

  async remove(id: string) {
    return await this.dbService.project.delete({
      where: { id },
    });
  }
}
