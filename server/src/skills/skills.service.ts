import { Injectable } from '@nestjs/common';
import { Prisma } from '../generated/client';
import { DbService } from '../db/db.service';

@Injectable()
export class SkillsService {
  constructor(private readonly dbService: DbService) {}

  async create(createSkillDto: Prisma.SkillCreateInput) {
    return await this.dbService.skill.create({
      data: createSkillDto,
    });
  }

  async findAll() {
    const skills = await this.dbService.skill.findMany();
    return skills;
  }

  async findOne(id: string) {
    return await this.dbService.skill.findUnique({
      where: { id },
    });
  }

  async update(id: string, updateSkillDto: Prisma.SkillUpdateInput) {
    return await this.dbService.skill.update({
      where: { id },
      data: updateSkillDto,
    });
  }

  async remove(id: string) {
    return await this.dbService.skill.delete({
      where: { id },
    });
  }
}
