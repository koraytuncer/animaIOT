import { Global, Module } from '@nestjs/common';
import { TelemetryEventsService } from './telemetry-events.service';

/**
 * @Global — event bus'ı yayıncı (TelemetryModule) ve tüketici (AnimalsModule)
 * arasında döngüsel bağımlılık kurmadan paylaştırır.
 */
@Global()
@Module({
  providers: [TelemetryEventsService],
  exports: [TelemetryEventsService],
})
export class TelemetryEventsModule {}
