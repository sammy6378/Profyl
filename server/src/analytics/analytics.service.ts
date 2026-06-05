import { Injectable } from '@nestjs/common';
import { Prisma } from '../generated/client';
import { DbService } from '../db/db.service';

@Injectable()
export class AnalyticsService {
  constructor(private readonly dbService: DbService) {}

  async create(createAnalyticsDto: Prisma.AnalyticsCreateInput) {
    return await this.dbService.analytics.create({ data: createAnalyticsDto });
  }

  async findAll() {
    return await this.dbService.analytics.findMany();
  }

  async findOne(id: string) {
    return await this.dbService.analytics.findUnique({ where: { id } });
  }

  async update(id: string, updateAnalyticsDto: Prisma.AnalyticsUpdateInput) {
    return await this.dbService.analytics.update({
      where: { id },
      data: updateAnalyticsDto,
    });
  }

  async remove(id: string) {
    return await this.dbService.analytics.delete({ where: { id } });
  }
}
