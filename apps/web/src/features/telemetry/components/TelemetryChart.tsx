import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { Telemetry } from '../types/telemetryTypes';

export function TelemetryChart({ history }: { history: Telemetry[] }) {
  const data = [...history].reverse().map((t) => ({
    time: new Date(t.timestamp).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }),
    heartRate: t.metrics.heartRate,
    bodyTemperature: t.metrics.bodyTemperature,
    animalActivity: t.metrics.animalActivity,
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle>Geçmiş Veriler</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={320}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="time" />
            <YAxis />
            <Tooltip />
            <Line type="monotone" dataKey="heartRate" stroke="#ef4444" name="Nabız" />
            <Line type="monotone" dataKey="bodyTemperature" stroke="#f59e0b" name="Sıcaklık" />
            <Line type="monotone" dataKey="animalActivity" stroke="#3b82f6" name="Aktivite" />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
