import { Module } from '@nestjs/common';
import { TerminusModule } from '@nestjs/terminus';
import { TelemetryModule } from '../telemetry/telemetry.module';
import { FirmwareModule } from '../firmware/firmware.module';
import { HealthController } from './health.controller';

@Module({
  imports: [TerminusModule, TelemetryModule, FirmwareModule],
  controllers: [HealthController],
})
export class HealthModule {}
