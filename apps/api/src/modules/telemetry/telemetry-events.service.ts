import { Injectable } from '@nestjs/common';
import { Observable, Subject } from 'rxjs';
import type { TelemetryDocument } from './telemetry.schema';

export interface TelemetrySavedEvent {
  deviceId: string;
  doc: TelemetryDocument;
}

/**
 * Süreç-içi telemetri olay yayını (SSE canlı akışı için). `save()` her yeni
 * okumada `publish` eder; SSE endpoint'i cihaza göre dinler.
 *
 * Cihaz başına ayrı Subject tutulur: her olay yalnızca o cihazın abonelerine gider
 * (tek global Subject'te her olay tüm abonelerde filtreleniyordu — O(abone)).
 *
 * NOT: Yayın süreç-içidir. Birden fazla API instance'ı çalışırsa bir SSE istemcisi
 * yalnızca bağlı olduğu instance'a düşen okumaları görür (bkz. docs/architecture.md
 * "Tek instance varsayımları").
 */
@Injectable()
export class TelemetryEventsService {
  private readonly all$ = new Subject<TelemetrySavedEvent>();
  private readonly byDevice = new Map<string, Subject<TelemetrySavedEvent>>();

  publish(event: TelemetrySavedEvent): void {
    this.all$.next(event);
    this.byDevice.get(event.deviceId)?.next(event);
  }

  /** Tüm cihazların olayları — geriye dönük uyumluluk (yeni kod observeDevice kullanmalı). */
  observe(): Observable<TelemetrySavedEvent> {
    return this.all$.asObservable();
  }

  /** Tek cihazın olayları; son abone ayrılınca cihazın Subject'i temizlenir. */
  observeDevice(deviceId: string): Observable<TelemetrySavedEvent> {
    return new Observable<TelemetrySavedEvent>((subscriber) => {
      let subject = this.byDevice.get(deviceId);
      if (!subject) {
        subject = new Subject<TelemetrySavedEvent>();
        this.byDevice.set(deviceId, subject);
      }
      const current = subject;
      const subscription = current.subscribe(subscriber);
      return () => {
        subscription.unsubscribe();
        if (!current.observed && this.byDevice.get(deviceId) === current) {
          this.byDevice.delete(deviceId);
        }
      };
    });
  }
}
