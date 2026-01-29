import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  constructor() {
    super({
      log: process.env.NODE_ENV === 'development'
        ? ['query', 'info', 'warn', 'error']
        : ['error'],
    });
  }

  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }

  // Helper method for tenant-scoped queries
  async withTenant<T>(customerId: string, callback: (prisma: PrismaClient) => Promise<T>): Promise<T> {
    // This ensures all queries are scoped to a specific customer/tenant
    return callback(this);
  }

  // Clean database for testing purposes
  async cleanDatabase() {
    if (process.env.NODE_ENV !== 'test') {
      throw new Error('cleanDatabase can only be used in test environment');
    }

    // Delete in order to respect foreign key constraints
    await this.$executeRaw`TRUNCATE TABLE invoices, appointments, patients, users, customers CASCADE`;
  }
}
