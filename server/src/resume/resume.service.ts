import { Injectable } from '@nestjs/common';
import { Prisma } from '../generated/client';
import { DbService } from '../db/db.service';

@Injectable()
export class ResumeService {
  constructor(private readonly dbService: DbService) {}

  async create(createResumeDto: Prisma.ResumeCreateInput) {
    return await this.dbService.resume.create({
      data: createResumeDto,
    });
  }

  async findAll() {
    return await this.dbService.resume.findMany();
  }

  async findOne(id: string) {
    return await this.dbService.resume.findUnique({
      where: {
        id,
      },
    });
  }

  async update(id: string, updateResumeDto: Prisma.ResumeUpdateInput) {
    return await this.dbService.resume.update({
      where: {
        id,
      },
      data: updateResumeDto,
    });
  }

  async remove(id: string) {
    return await this.dbService.resume.delete({
      where: {
        id,
      },
    });
  }
}
