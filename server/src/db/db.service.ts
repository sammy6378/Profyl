// import { Injectable } from '@nestjs/common';
// import { PrismaClient } from '../generated/client';
// import { PrismaPg } from '@prisma/adapter-pg';

// @Injectable()
// export class DbService extends PrismaClient {
//   constructor() {
//     const adapter = new PrismaPg({
//       connectionString: process.env.DATABASE_URL as string,
//     });
//     super({ adapter });
//     console.log('Database connected');
//   }
// }

import {
  Injectable,
  OnModuleInit,
  OnModuleDestroy,
  Logger,
} from '@nestjs/common';
import { PrismaClient } from '../generated/client';
import { PrismaPg } from '@prisma/adapter-pg';

@Injectable()
export class DbService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger(DbService.name);
  private connectionAttempts = 0;
  private maxRetries = 5;

  constructor() {
    const logger = new Logger(DbService.name);

    try {
      const connectionString = process.env.DATABASE_URL;

      if (!connectionString) {
        throw new Error('DATABASE_URL environment variable is not set');
      }

      const adapter = new PrismaPg({
        connectionString: connectionString,
      });

      super({ adapter });
      this.logger.log('DbService initialized');
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : typeof error === 'string'
            ? error
            : JSON.stringify(error);
      logger.error(`Failed to initialize DbService: ${message}`);
      throw error;
    }
  }

  async onModuleInit() {
    await this.connectWithRetry();
  }

  async onModuleDestroy() {
    this.logger.log('Disconnecting from database...');
    await this.$disconnect();
    this.logger.log('Database disconnected');
  }

  private async connectWithRetry(): Promise<void> {
    while (this.connectionAttempts < this.maxRetries) {
      try {
        this.logger.log(
          `Attempting database connection (${this.connectionAttempts + 1}/${this.maxRetries})...`,
        );
        await this.$connect();
        this.logger.log('✅ Database connected successfully');
        return;
      } catch (error: unknown) {
        this.connectionAttempts++;
        const message =
          error instanceof Error
            ? error.message
            : typeof error === 'string'
              ? error
              : JSON.stringify(error);
        this.logger.error(
          `Database connection attempt ${this.connectionAttempts} failed: ${message}`,
        );

        if (this.connectionAttempts >= this.maxRetries) {
          this.logger.error('Failed to connect to database after all retries');
          throw new Error(`Unable to connect to database: ${message}`);
        }

        // Wait before retrying (exponential backoff)
        const delay = 1000 * Math.pow(2, this.connectionAttempts);
        this.logger.log(`Retrying in ${delay}ms...`);
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }
  }

  // Optional: Add a health check method
  async checkHealth(): Promise<boolean> {
    try {
      await this.$queryRaw`SELECT 1`;
      return true;
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : typeof error === 'string'
            ? error
            : JSON.stringify(error);
      this.logger.error('Health check failed:', message);
      return false;
    }
  }
}
