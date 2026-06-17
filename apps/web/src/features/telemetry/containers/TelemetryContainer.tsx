import { useState } from 'react';
import { Activity, Heart, Thermometer, Battery } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { PAGE_META } from '@/components/common/pageMeta';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useAnimals } from '@/features/animals/hooks/useAnimals';
import { useLatestTelemetry, useTelemetryHistory } from '../hooks/useTelemetry';
import { MetricCard } from '../components/MetricCard';
import { TelemetryChart } from '../components/TelemetryChart';

export function TelemetryContainer() {
  const { data: animals = [] } = useAnimals();
  const [animalId, setAnimalId] = useState<string | null>(null);
  const { data: latest } = useLatestTelemetry(animalId);
  const { data: history = [] } = useTelemetryHistory(animalId);

  return (
    <div className="p-8">
      <PageHeader
        title={PAGE_META.telemetry.title}
        description={PAGE_META.telemetry.description}
        action={
          <Select value={animalId ?? ''} onValueChange={setAnimalId}>
            <SelectTrigger className="w-64">
              <SelectValue placeholder="Hayvan seçin" />
            </SelectTrigger>
            <SelectContent>
              {animals.map((a) => (
                <SelectItem key={a._id} value={a._id}>
                  {a.earTag} {a.name ? `- ${a.name}` : ''}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        }
      />

      {!animalId && <p className="text-neutral-500">Verileri görmek için bir hayvan seçin.</p>}

      {animalId && !latest && (
        <p className="text-neutral-500">Bu hayvana ait telemetri verisi bulunamadı.</p>
      )}

      {latest && (
        <>
          <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
            <MetricCard icon={Heart} label="Nabız" value={`${latest.metrics.heartRate} bpm`} />
            <MetricCard icon={Thermometer} label="Vücut Sıcaklığı" value={`${latest.metrics.bodyTemperature} °C`} />
            <MetricCard icon={Activity} label="Aktivite" value={`${latest.metrics.animalActivity}`} />
            <MetricCard icon={Battery} label="Batarya" value={`${latest.metrics.batteryLevel}%`} />
          </div>
          <TelemetryChart history={history} />
        </>
      )}
    </div>
  );
}
