import { BadRequestException } from '@nestjs/common';
import { MESSAGES } from '../../../common/messages';
import {
  TELEMETRY_HISTORY_DEFAULT_RANGE_MS,
  TELEMETRY_HISTORY_MAX_RANGE_MS,
  TELEMETRY_MAX_FUTURE_MS,
  TELEMETRY_MAX_PAST_MS,
} from '../telemetry.constants';

export interface TelemetryRange {
  from: Date;
  to: Date;
}

function parseDate(value: string | Date | undefined): Date | undefined {
  if (value === undefined || value === null || value === '') return undefined;
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new BadRequestException(MESSAGES.common.invalidDateRange);
  }
  return date;
}

/**
 * Gecmis sorgusu icin from/to'yu dogrular ve sinirlar.
 * - Gecersiz tarih → 400
 * - from > to → 400
 * - Aralik TELEMETRY_HISTORY_MAX_RANGE_MS'i asarsa `from` ileri cekilir (en yeni veri korunur)
 * - from verilmezse varsayilan pencere uygulanir
 */
export function parseTelemetryRange(
  from?: string | Date,
  to?: string | Date,
  now: Date = new Date(),
): TelemetryRange {
  const toDate = parseDate(to) ?? now;
  let fromDate =
    parseDate(from) ??
    new Date(toDate.getTime() - TELEMETRY_HISTORY_DEFAULT_RANGE_MS);

  if (fromDate.getTime() > toDate.getTime()) {
    throw new BadRequestException(MESSAGES.common.invalidDateRange);
  }
  if (toDate.getTime() - fromDate.getTime() > TELEMETRY_HISTORY_MAX_RANGE_MS) {
    fromDate = new Date(toDate.getTime() - TELEMETRY_HISTORY_MAX_RANGE_MS);
  }
  return { from: fromDate, to: toDate };
}

/** Ingest: olcum zaman damgasi kabul penceresinde mi (cok eski / ileri tarihli degil). */
export function isTelemetryTimestampAcceptable(
  timestamp: string | Date,
  now: number = Date.now(),
): boolean {
  const time =
    timestamp instanceof Date ? timestamp.getTime() : Date.parse(timestamp);
  if (Number.isNaN(time)) return false;
  return (
    time <= now + TELEMETRY_MAX_FUTURE_MS && time >= now - TELEMETRY_MAX_PAST_MS
  );
}
