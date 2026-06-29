import { Injectable } from '@nestjs/common';
import { RolloutService } from '../services/rollout.service';
import { FirmwareRolloutDto } from '../dto/firmware.dto';

/** Firmware rollout orkestrasyonu — ileride audit log ve bildirim buraya eklenir. */
@Injectable()
export class DeployFirmwareUseCase {
  constructor(private readonly rolloutService: RolloutService) {}

  execute(dto: FirmwareRolloutDto) {
    return this.rolloutService.createRollout(dto);
  }
}
