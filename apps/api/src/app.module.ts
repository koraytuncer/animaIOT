import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import {
  I18nModule,
  AcceptLanguageResolver,
  HeaderResolver,
  QueryResolver,
} from 'nestjs-i18n';
import * as path from 'path';
import { AuthModule } from './modules/auth/auth.module';
import { FarmsModule } from './modules/farms/farms.module';
import { AnimalsModule } from './modules/animals/animals.module';
import { DevicesModule } from './modules/devices/devices.module';
import { AssignmentsModule } from './modules/assignments/assignments.module';
import { TelemetryModule } from './modules/telemetry/telemetry.module';
import { OtaModule } from './modules/ota/ota.module';
import { CitiesModule } from './modules/cities/cities.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';
import { FirmsModule } from './modules/firms/firms.module';
import { TicketsModule } from './modules/tickets/tickets.module';
import { AdminModule } from './modules/admin/admin.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    I18nModule.forRoot({
      fallbackLanguage: 'tr',
      loaderOptions: {
        path: path.join(__dirname, '/i18n/'),
        watch: true,
      },
      // Dil tespit sırası: frontend'in gönderdiği x-lang header önceliklidir,
      // sonra ?lang= query, son olarak tarayıcının Accept-Language başlığı.
      resolvers: [
        new HeaderResolver(['x-lang']),
        new QueryResolver(['lang']),
        AcceptLanguageResolver,
      ],
    }),
    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        uri: config.get<string>('MONGO_URI'),
      }),
    }),
    AuthModule,
    CitiesModule,
    FarmsModule,
    AnimalsModule,
    DevicesModule,
    AssignmentsModule,
    TelemetryModule,
    OtaModule,
    DashboardModule,
    FirmsModule,
    TicketsModule,
    AdminModule,
  ],
})
export class AppModule {}
