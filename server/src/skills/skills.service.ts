import { Injectable } from '@nestjs/common';
import { DbService } from '../db/db.service';
import { Prisma } from '../generated/client';

@Injectable()
export class SkillsService {
  constructor(private readonly dbService: DbService) {}

  async create(dto: Prisma.SkillCreateInput) {
    let skill = await this.dbService.skill.findUnique({
      where: {
        name: dto.name,
      },
    });

    if (!skill) {
      skill = await this.dbService.skill.create({
        data: {
          name: dto.name,
        },
      });
    }

    return skill;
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
