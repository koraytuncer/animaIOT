import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from '../auth/auth.module';
import { CitiesModule } from '../cities/cities.module';
import { TelemetryModule } from '../telemetry/telemetry.module';
import { Firma, FirmaSchema } from './firma.schema';
import { User, UserSchema } from '../auth/user.schema';
import { Device, DeviceSchema } from '../devices/device.schema';
import { FirmsService } from './firms.service';
import { AdminFirmsService } from './services/admin-firms.service';
import { FirmsController } from './firms.controller';
import { AdminFirmsController } from './controllers/admin-firms.controller';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Firma.name, schema: FirmaSchema },
      { name: User.name, schema: UserSchema },
      { name: Device.name, schema: DeviceSchema },
    ]),
    AuthModule,
    CitiesModule,
    TelemetryModule,
  ],
  controllers: [FirmsController, AdminFirmsController],
  providers: [FirmsService, AdminFirmsService],
  exports: [FirmsService, AdminFirmsService],
})
export class FirmsModule {}
