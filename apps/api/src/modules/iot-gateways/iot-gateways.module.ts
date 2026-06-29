import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from '../auth/auth.module';
import { Device, DeviceSchema } from '../devices/device.schema';
import { Gateway, GatewaySchema } from './schemas/gateway.schema';
import { GatewaysService } from './services/gateways.service';
import { AdminGatewaysController } from './controllers/admin-gateways.controller';
import { RolesGuard } from '../../common/guards/roles.guard';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Gateway.name, schema: GatewaySchema },
      { name: Device.name, schema: DeviceSchema },
    ]),
    AuthModule,
  ],
  controllers: [AdminGatewaysController],
  providers: [GatewaysService, RolesGuard],
  exports: [GatewaysService, MongooseModule],
})
export class IotGatewaysModule {}
