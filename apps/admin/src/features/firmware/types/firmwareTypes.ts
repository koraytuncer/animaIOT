// OTA/firmware sözleşmeleri paylaşımlı pakette tutulur (backend şemalarıyla tek kaynak).
export type {
  CancelRolloutInput,
  CancelRolloutResult,
  CreateRolloutResult,
  FirmwareDetail,
  FirmwareRollout,
  FirmwareUpdateRecord,
  FirmwareVersion,
  RolloutDetail,
} from '@repo/types';
import type { CreateRolloutResult } from '@repo/types';

/** Rollout oluşturma sonucunun özet sayıları (sihirbazın son adımında gösterilir). */
export type RolloutResultSummary = Omit<CreateRolloutResult, 'rollout'>;
