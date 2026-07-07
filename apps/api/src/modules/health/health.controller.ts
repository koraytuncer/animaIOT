import { Controller, Get } from '@nestjs/common';
import { HealthCheck, HealthCheckService, MongooseHealthIndicator } from '@nestjs/terminus';
import { SkipThrottle } from '@nestjs/throttler';
import { Public } from '../../common/decorators/public.decorator';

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
  ) {}

  /** Liveness — süreç ayakta mı. */
  @Get()
  liveness() {
    return { status: 'ok' };
  }

  /** Readiness — bağımlılıklar (MongoDB) hazır mı. Hazır değilse 503 döner. */
  @Get('ready')
  @HealthCheck()
  readiness() {
    return this.health.check([() => this.mongoose.pingCheck('database')]);
  }

  /** Sürüm/uptime bilgisi. */
  @Get('info')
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
