import { Injectable, NotFoundException } from '@nestjs/common';
import { DbService } from '../db/db.service';
import { CreateProfileSkillDto } from '../../utils/validation';
import { Prisma } from '../generated/client';

@Injectable()
export class ProfileSkillsService {
  constructor(private readonly dbService: DbService) {}

  async create(dto: CreateProfileSkillDto) {
    const skill = await this.dbService.skill.findUnique({
      where: {
        id: dto.skill_id,
      },
    });

    if (!skill) {
      return new NotFoundException('Skill not found');
    }

    return this.dbService.profileSkill.create({
      data: {
        profile_id: dto.profile_id,
        skill_id: dto.skill_id,
        category: dto.category,
        level: dto.level,
      },
      include: {
        Skill: true,
      },
    });
  }

  async findAll(userId: string) {
    if (userId) {
      return await this.dbService.profileSkill.findMany({
        where: { profile_id: userId },
      });
    }
    return await this.dbService.profileSkill.findMany();
  }

  async findOne(id: string) {
    return await this.dbService.profileSkill.findUnique({ where: { id } });
  }

  async update(
    id: string,
    updateProfileSkillDto: Prisma.ProfileSkillUpdateInput,
  ) {
    return await this.dbService.profileSkill.update({
      where: { id },
      data: updateProfileSkillDto,
    });
  }

  async remove(id: string) {
    return await this.dbService.profileSkill.delete({ where: { id } });
  }
}
