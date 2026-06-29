import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from '../auth/auth.module';
import { TicketsModule } from '../tickets/tickets.module';
import { Firma, FirmaSchema } from '../firms/firma.schema';
import { Device, DeviceSchema } from '../devices/device.schema';
import { Animal, AnimalSchema } from '../animals/animal.schema';
import { Assignment, AssignmentSchema } from '../assignments/assignment.schema';
import { User, UserSchema } from '../auth/user.schema';
import {
  FirmwareVersion,
  FirmwareVersionSchema,
} from './schemas/firmware-version.schema';
import {
  FirmwareRollout,
  FirmwareRolloutSchema,
} from './schemas/firmware-rollout.schema';
import {
  FirmwareUpdateRecord,
  FirmwareUpdateRecordSchema,
} from './schemas/firmware-update-record.schema';
import { AuditLog, AuditLogSchema } from './schemas/audit-log.schema';
import { Gateway, GatewaySchema } from './schemas/gateway.schema';
import { Webhook, WebhookSchema } from './schemas/webhook.schema';
import {
  WebhookDelivery,
  WebhookDeliverySchema,
} from './schemas/webhook-delivery.schema';
import {
  SystemSettings,
  SystemSettingsSchema,
} from './schemas/system-settings.schema';
import {
  SmtpSettings,
  SmtpSettingsSchema,
} from './schemas/smtp-settings.schema';
import {
  ConfigProfile,
  ConfigProfileSchema,
} from './schemas/config-profile.schema';
import { AdminService } from './admin.service';
import { AdminFirmwareService } from './admin-firmware.service';
import { FirmwareStorageService } from './firmware-storage.service';
import { AdminAuditService } from './admin-audit.service';
import { AdminUsersService } from './admin-users.service';
import { AdminWebhooksService } from './admin-webhooks.service';
import { AdminSettingsService } from './admin-settings.service';
import { AdminGatewaysService } from './admin-gateways.service';
import { AdminConfigProfilesService } from './admin-config-profiles.service';
import { DeviceConfigService } from './device-config.service';
import { AdminController } from './admin.controller';
import { RolesGuard } from '../../common/guards/roles.guard';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Firma.name, schema: FirmaSchema },
      { name: Device.name, schema: DeviceSchema },
      { name: Animal.name, schema: AnimalSchema },
      { name: Assignment.name, schema: AssignmentSchema },
      { name: User.name, schema: UserSchema },
      { name: FirmwareVersion.name, schema: FirmwareVersionSchema },
      { name: FirmwareRollout.name, schema: FirmwareRolloutSchema },
      { name: FirmwareUpdateRecord.name, schema: FirmwareUpdateRecordSchema },
      { name: AuditLog.name, schema: AuditLogSchema },
      { name: Gateway.name, schema: GatewaySchema },
      { name: Webhook.name, schema: WebhookSchema },
      { name: WebhookDelivery.name, schema: WebhookDeliverySchema },
      { name: SystemSettings.name, schema: SystemSettingsSchema },
      { name: SmtpSettings.name, schema: SmtpSettingsSchema },
      { name: ConfigProfile.name, schema: ConfigProfileSchema },
    ]),
    AuthModule,
    TicketsModule, // TicketsService (admin ticket yönetimi)
  ],
  controllers: [AdminController],
  providers: [
    AdminService,
    AdminFirmwareService,
    FirmwareStorageService,
    AdminAuditService,
    AdminUsersService,
    AdminWebhooksService,
    AdminSettingsService,
    AdminGatewaysService,
    AdminConfigProfilesService,
    DeviceConfigService,
    RolesGuard,
  ],
})
export class AdminModule {}
