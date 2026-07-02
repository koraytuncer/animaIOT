import { Module } from '@nestjs/common';
import { DevicesModule } from '../devices/devices.module';
import { TelemetryModule } from '../telemetry/telemetry.module';
import { DeviceGatewayController } from './device-gateway.controller';

@Module({
  imports: [DevicesModule, TelemetryModule],
  controllers: [DeviceGatewayController],
})
export class DeviceGatewayModule {}
