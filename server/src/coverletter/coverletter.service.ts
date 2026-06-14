import { Injectable } from '@nestjs/common';
import { DbService } from '../db/db.service';
import { Prisma, VISIBLE } from '../generated/client';

@Injectable()
export class CoverletterService {
  constructor(private readonly dbService: DbService) {}

  async create(createCoverletterDto: Prisma.CoverLetterCreateInput) {
    return await this.dbService.coverLetter.create({
      data: createCoverletterDto,
    });
  }

  async findAll(userId: string) {
    if (userId) {
      return await this.dbService.coverLetter.findMany({
        where: { profile_id: userId },
      });
    }
    return await this.dbService.coverLetter.findMany();
  }

  async getPublicCoverLetter(slug: string) {
    return await this.dbService.coverLetter.findUnique({
      where: { slug, visibility: VISIBLE.PUBLIC },
    });
  }

  async findOne(id: string) {
    return await this.dbService.coverLetter.findUnique({
      where: {
        id,
      },
    });
  }

  async update(
    id: string,
    updateCoverletterDto: Prisma.CoverLetterUpdateInput,
  ) {
    return await this.dbService.coverLetter.update({
      where: {
        id,
      },
      data: updateCoverletterDto,
    });
  }

  async remove(id: string) {
    return await this.dbService.coverLetter.delete({
      where: {
        id,
      },
    });
  }
}
