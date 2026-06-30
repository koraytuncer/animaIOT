import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from '../auth/auth.module';
import { Device, DeviceSchema } from '../devices/device.schema';
import { Gateway, GatewaySchema } from './schemas/gateway.schema';
import { GatewaysService } from './services/gateways.service';
import { AdminGatewaysController } from './controllers/admin-gateways.controller';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Gateway.name, schema: GatewaySchema },
      { name: Device.name, schema: DeviceSchema },
    ]),
    AuthModule,
  ],
  controllers: [AdminGatewaysController],
  providers: [GatewaysService],
  exports: [GatewaysService, MongooseModule],
})
export class IotGatewaysModule {}
