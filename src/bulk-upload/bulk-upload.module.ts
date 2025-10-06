import { Module } from '@nestjs/common';
import { ThrottlerModule } from '@nestjs/throttler';
import { BulkUploadService } from './bulk-upload.service';
import { BulkUploadController } from './bulk-upload.controller';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [
    PrismaModule,
    ThrottlerModule.forRoot([
      {
        name: 'bulk-upload',
        ttl: 60000, 
        limit: 3,
      },
    ]),
  ],
  providers: [BulkUploadService],
  controllers: [BulkUploadController],
  exports: [BulkUploadService],
})
export class BulkUploadModule {}
