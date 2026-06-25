import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from '../auth/auth.module';
import { Firma, FirmaSchema } from './firma.schema';
import { User, UserSchema } from '../auth/user.schema';
import { Device, DeviceSchema } from '../devices/device.schema';
import { FirmsService } from './firms.service';
import { FirmsController } from './firms.controller';
import { RolesGuard } from '../../common/guards/roles.guard';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Firma.name, schema: FirmaSchema },
      { name: User.name, schema: UserSchema },
      { name: Device.name, schema: DeviceSchema },
    ]),
    AuthModule, // JwtModule (token imzalama) + JwtStrategy
  ],
  controllers: [FirmsController],
  providers: [FirmsService, RolesGuard],
  exports: [FirmsService],
})
export class FirmsModule {}
