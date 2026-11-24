import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { RolloutService } from './rollout.service';

/**
 * Rollout zamanlayicisi.
 *  - Her dakika: zamani gelen planli (scheduled) rollout'lari baslatir.
 *  - Her saat: zaman asimina ugrayan cihaz guncelleme kayitlarini kapatir.
 *
 * Ayni surecte ust uste binmeyi `running` bayraklari engeller. Birden fazla API instance'i
 * ayni anda calisabilir: aktivasyon DB'de atomik ustlenme ile, zaman asimi ise kosullu
 * updateMany ile yapildigi icin cift islem olusmaz (dagitik kilit gerekmez).
 */
@Injectable()
export class RolloutSchedulerService {
  private readonly logger = new Logger(RolloutSchedulerService.name);
  private activating = false;
  private expiring = false;

  constructor(private readonly rolloutService: RolloutService) {}

  @Cron(CronExpression.EVERY_MINUTE, { name: 'ota-activate-due-rollouts' })
  async activateDueRollouts(): Promise<void> {
    if (this.activating) return;
    this.activating = true;
    try {
      const activated = await this.rolloutService.activateDueRollouts();
      if (activated > 0) this.logger.log(`${activated} planli rollout baslatildi`);
    } catch (err) {
      this.logger.error(
        'Planli rollout isi hatasi',
        err instanceof Error ? err.stack : String(err),
      );
    } finally {
      this.activating = false;
    }
  }

  @Cron(CronExpression.EVERY_HOUR, { name: 'ota-expire-stale-records' })
  async expireStaleRecords(): Promise<void> {
    if (this.expiring) return;
    this.expiring = true;
    try {
      const expired = await this.rolloutService.expireStaleRecords();
      if (expired > 0) {
        this.logger.warn(`${expired} OTA kaydi zaman asimi nedeniyle basarisiz sayildi`);
      }
    } catch (err) {
      this.logger.error(
        'OTA zaman asimi isi hatasi',
        err instanceof Error ? err.stack : String(err),
      );
    } finally {
      this.expiring = false;
    }
  }
}
