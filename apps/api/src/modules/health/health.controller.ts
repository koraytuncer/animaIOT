import { Controller, Get, ServiceUnavailableException, SetMetadata } from '@nestjs/common';
import {
  HealthCheck,
  HealthCheckService,
  MongooseHealthIndicator,
  type HealthIndicatorResult,
} from '@nestjs/terminus';
import { MqttConsumerService } from '../telemetry/mqtt-consumer.service';
import { FirmwareStorageService } from '../firmware/services/firmware-storage.service';
import { SkipThrottle } from '@nestjs/throttler';
import { AccountType } from '@repo/types';
import { IS_PUBLIC_KEY, Public } from '../../common/decorators/public.decorator';
import { Roles } from '../../common/decorators/roles.decorator';

/**
 * Konteyner/K8s probe endpoint'leri. Global JwtAuthGuard nedeniyle @Public,
 * otomatik/sık çağrıldıkları için @SkipThrottle.
 */
@Controller('health')
@Public()
@SkipThrottle()
export class HealthController {
  constructor(
    private readonly health: HealthCheckService,
    private readonly mongoose: MongooseHealthIndicator,
    private readonly mqttConsumer: MqttConsumerService,
    private readonly firmwareStorage: FirmwareStorageService,
  ) {}

  /** Liveness — süreç ayakta mı. */
  @Get()
  liveness() {
    return { status: 'ok' };
  }

  /**
   * Readiness — MongoDB ve firmware depolama hazır mı; değilse 503 döner.
   * MQTT bağlantı durumu yalnızca bilgi amaçlı raporlanır: broker kopukken HTTP ingest
   * çalışmaya devam ettiği için instance trafikten çekilmez.
   */
  @Get('ready')
  @HealthCheck()
  readiness() {
    return this.health.check([
      () => this.mongoose.pingCheck('database'),
      async (): Promise<HealthIndicatorResult> => {
        const writable = await this.firmwareStorage.isWritable();
        const result: HealthIndicatorResult = {
          firmwareStorage: { status: writable ? 'up' : 'down' },
        };
        if (!writable) {
          throw new ServiceUnavailableException(result);
        }
        return result;
      },
      (): HealthIndicatorResult => ({
        mqtt: { status: 'up', connected: this.mqttConsumer.isConnected() },
      }),
    ]);
  }

  /**
   * Sürüm/uptime/ortam bilgisi — keşif amaçlı kullanılabildiği için herkese açık değil:
   * sınıf seviyesindeki @Public burada geri alınır, yalnızca admin JWT ile erişilir.
   */
  @Get('info')
  @SetMetadata(IS_PUBLIC_KEY, false)
  @Roles(AccountType.Admin)
  info() {
    return {
      status: 'ok',
      uptime: process.uptime(),
      version: process.env.npm_package_version ?? 'unknown',
      env: process.env.NODE_ENV ?? 'development',
      timestamp: new Date().toISOString(),
    };
  }
}
