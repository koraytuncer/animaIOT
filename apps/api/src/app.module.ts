import { Module, MiddlewareConsumer, NestModule } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { ScheduleModule } from '@nestjs/schedule';
import {
  I18nModule,
  AcceptLanguageResolver,
  HeaderResolver,
  QueryResolver,
} from 'nestjs-i18n';
import * as fs from 'fs';
import * as path from 'path';
import { RolesGuard } from './common/guards/roles.guard';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { AuthModule } from './modules/auth/auth.module';
import { FarmsModule } from './modules/farms/farms.module';
import { AnimalsModule } from './modules/animals/animals.module';
import { DevicesModule } from './modules/devices/devices.module';
import { AssignmentsModule } from './modules/assignments/assignments.module';
import { TelemetryModule } from './modules/telemetry/telemetry.module';
import { OtaModule } from './modules/ota/ota.module';
import { DeviceGatewayModule } from './modules/device-gateway/device-gateway.module';
import { CitiesModule } from './modules/cities/cities.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';
import { PartnersModule } from './modules/partners/partners.module';
import { TicketsModule } from './modules/tickets/tickets.module';
import { FirmwareModule } from './modules/firmware/firmware.module';
import { ConfigProfilesModule } from './modules/config-profiles/config-profiles.module';
import { UsersModule } from './modules/users/users.module';
import { AuditLogsModule } from './modules/audit-logs/audit-logs.module';
import { WebhooksModule } from './modules/webhooks/webhooks.module';
import { SystemSettingsModule } from './modules/system-settings/system-settings.module';
import { IotGatewaysModule } from './modules/iot-gateways/iot-gateways.module';
import { AlarmRulesModule } from './modules/alarm-rules/alarm-rules.module';
import { AlarmsModule } from './modules/alarms/alarms.module';
import { HealthModule } from './modules/health/health.module';
import { TelemetryEventsModule } from './modules/telemetry/telemetry-events.module';
import { ensureReplicaSet } from './common/database/ensure-replica-set';
import { validateEnv } from './config/env.validation';
import { CryptoModule } from './common/crypto/crypto.module';
import { RequestContextMiddleware } from './common/context/request-context.middleware';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validate: validateEnv }),
    CryptoModule,
    ScheduleModule.forRoot(),
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 100 }]),
    I18nModule.forRoot({
      fallbackLanguage: 'tr',
      loaderOptions: {
        path: (() => {
          const paths = [
            path.join(__dirname, '/i18n/'),
            path.join(process.cwd(), 'dist/i18n'),
            path.join(process.cwd(), 'src/i18n'),
            path.join(process.cwd(), 'apps/api/dist/i18n'),
            path.join(process.cwd(), 'apps/api/src/i18n'),
          ];
          for (const p of paths) {
            try {
              if (fs.existsSync(p)) {
                return p;
              }
            } catch {
              // Ignore errors (e.g. permission issues or invalid paths) and try next path
            }
          }
          return paths[0];
        })(),
        watch: true,
      },
      resolvers: [
        new HeaderResolver(['x-lang']),
        new QueryResolver(['lang']),
        AcceptLanguageResolver,
      ],
    }),
    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: async (config: ConfigService) => {
        const uri = config.get<string>('MONGO_URI');
        if (!uri) throw new Error('MONGO_URI tanımlı değil');

        const autoInit =
          config.get<string>('MONGO_AUTO_INIT_REPLICA_SET', 'true') === 'true';
        if (autoInit) {
          await ensureReplicaSet(uri);
        }

        return { uri };
      },
    }),
    TelemetryEventsModule,
    AuthModule,
    CitiesModule,
    FarmsModule,
    AnimalsModule,
    DevicesModule,
    AssignmentsModule,
    TelemetryModule,
    OtaModule,
    DeviceGatewayModule,
    DashboardModule,
    PartnersModule,
    TicketsModule,
    FirmwareModule,
    ConfigProfilesModule,
    UsersModule,
    AuditLogsModule,
    WebhooksModule,
    SystemSettingsModule,
    IotGatewaysModule,
    AlarmRulesModule,
    AlarmsModule,
    HealthModule,
  ],
  providers: [
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(RequestContextMiddleware).forRoutes('*');
  }
}
