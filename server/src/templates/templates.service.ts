import { Injectable } from '@nestjs/common';
import { DbService } from '../db/db.service';

@Injectable()
export class TemplatesService {
    constructor(private readonly dbService: DbService) {}

    async create(){}

    async getAll(){}

    async getById(){}

    async update(){}

    async delete(){}
}
