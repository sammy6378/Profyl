import { Injectable } from '@nestjs/common';
import { DbService } from '../db/db.service';
import { Prisma } from '../generated/client';

@Injectable()
export class CertificationService {
  constructor(private readonly dbService: DbService) {}

  async create(createCertificationDto: Prisma.certificationsCreateInput) {
    return await this.dbService.certifications.create({
      data: createCertificationDto,
    });
  }

  async findAll(userId: string) {
    if (userId) {
      return await this.dbService.certifications.findMany({
        where: { profile_id: userId },
      });
    }
    return await this.dbService.certifications.findMany();
  }

  async findOne(id: string) {
    return await this.dbService.certifications.findUnique({
      where: { id },
    });
  }

  async update(
    id: string,
    updateCertificationDto: Prisma.certificationsUpdateInput,
  ) {
    return await this.dbService.certifications.update({
      where: { id },
      data: updateCertificationDto,
    });
  }

  async remove(id: string) {
    return await this.dbService.certifications.delete({
      where: { id },
    });
  }
}
