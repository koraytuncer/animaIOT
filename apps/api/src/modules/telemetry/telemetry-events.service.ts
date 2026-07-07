import { Injectable } from '@nestjs/common';
import { Observable, Subject } from 'rxjs';
import type { TelemetryDocument } from './telemetry.schema';

export interface TelemetrySavedEvent {
  deviceId: string;
  doc: TelemetryDocument;
}

/**
 * Süreç-içi telemetri olay yayını (SSE canlı akışı için). `save()` her yeni
 * okumada `publish` eder; SSE endpoint'i `observe()` ile dinleyip cihaza göre filtreler.
 */
@Injectable()
export class TelemetryEventsService {
  private readonly stream$ = new Subject<TelemetrySavedEvent>();

  publish(event: TelemetrySavedEvent): void {
    this.stream$.next(event);
  }

  observe(): Observable<TelemetrySavedEvent> {
    return this.stream$.asObservable();
  }
}
