import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from '../auth/auth.module';
import { AuditLog, AuditLogSchema } from './schemas/audit-log.schema';
import { AuditLogsService } from './services/audit-logs.service';
import { AdminAuditLogsController } from './controllers/admin-audit-logs.controller';
import { RolesGuard } from '../../common/guards/roles.guard';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: AuditLog.name, schema: AuditLogSchema }]),
    AuthModule,
  ],
  controllers: [AdminAuditLogsController],
  providers: [AuditLogsService, RolesGuard],
  exports: [AuditLogsService, MongooseModule],
})
export class AuditLogsModule {}
