import { Injectable } from '@nestjs/common';
import { Prisma } from '../generated/client';
import { DbService } from '../db/db.service';

@Injectable()
export class ProjectsService {
  constructor(private readonly dbService: DbService) {}

  create(createProjectDto: Prisma.ProjectCreateInput) {
    return this.dbService.project.create({
      data: createProjectDto,
    });
  }

  findAll() {
    return this.dbService.project.findMany();
  }

  findOne(id: string) {
    return this.dbService.project.findUnique({
      where: { id },
    });
  }

  update(id: string, updateProjectDto: Prisma.ProjectUpdateInput) {
    return this.dbService.project.update({
      where: { id },
      data: updateProjectDto,
    });
  }

  remove(id: string) {
    return this.dbService.project.delete({
      where: { id },
    });
  }
}
