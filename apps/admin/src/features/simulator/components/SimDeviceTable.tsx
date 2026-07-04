import { Trash2 } from 'lucide-react';
import {
  Badge,
  Button,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@repo/ui';
import { SIM_SCENARIOS, type SimDeviceStatus } from '../services/simulatorControlService';

interface SimDeviceTableProps {
  devices: SimDeviceStatus[];
  onScenarioChange: (deviceCode: string, scenario: string) => void;
  onRemove: (deviceCode: string) => void;
}

function formatLastSeen(iso: string | null): string {
  if (!iso) return '—';
  const diffSec = Math.round((Date.now() - new Date(iso).getTime()) / 1000);
  if (diffSec < 5) return 'az once';
  if (diffSec < 60) return `${diffSec} sn once`;
  return `${Math.round(diffSec / 60)} dk once`;
}

export function SimDeviceTable({ devices, onScenarioChange, onRemove }: SimDeviceTableProps) {
  if (devices.length === 0) {
    return (
      <div className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
        Henuz cihaz yok. "Sanal Cihaz Uret" ile baslayin.
      </div>
    );
  }

  return (
    <div className="rounded-md border bg-card overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/30">
            <TableHead className="text-xs font-semibold uppercase tracking-wider">Cihaz Kodu</TableHead>
            <TableHead className="text-xs font-semibold uppercase tracking-wider">Donanim</TableHead>
            <TableHead className="text-xs font-semibold uppercase tracking-wider">Firmware</TableHead>
            <TableHead className="text-xs font-semibold uppercase tracking-wider">Durum</TableHead>
            <TableHead className="text-xs font-semibold uppercase tracking-wider">Son Telemetri</TableHead>
            <TableHead className="text-xs font-semibold uppercase tracking-wider">Senaryo</TableHead>
            <TableHead className="w-10" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {devices.map((d) => (
            <TableRow key={d.deviceCode}>
              <TableCell className="font-mono text-sm font-medium">{d.deviceCode}</TableCell>
              <TableCell>
                <Badge variant="secondary" className="font-normal text-xs">{d.hardwareType}</Badge>
              </TableCell>
              <TableCell className="font-mono text-xs text-muted-foreground">v{d.firmwareVersion}</TableCell>
              <TableCell>
                {d.running ? (
                  <span className="inline-flex items-center gap-1.5 rounded bg-success/10 px-1.5 py-0.5 text-xs font-semibold text-success">
                    <span className="size-1.5 rounded-full bg-success animate-pulse" />
                    Calisiyor
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded bg-muted px-1.5 py-0.5 text-xs font-semibold text-muted-foreground">
                    <span className="size-1.5 rounded-full bg-muted-foreground" />
                    Durgun
                  </span>
                )}
              </TableCell>
              <TableCell className="text-xs text-muted-foreground">{formatLastSeen(d.lastTelemetryAt)}</TableCell>
              <TableCell>
                <Select value={d.scenario} onValueChange={(v) => onScenarioChange(d.deviceCode, v)}>
                  <SelectTrigger className="h-8 w-36 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {SIM_SCENARIOS.map((s) => (
                      <SelectItem key={s} value={s} className="text-xs">
                        {s}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </TableCell>
              <TableCell>
                <Button
                  variant="ghost"
                  size="sm"
                  className="size-8 p-0 text-muted-foreground hover:text-destructive"
                  onClick={() => onRemove(d.deviceCode)}
                  title="Cihazi sil"
                >
                  <Trash2 className="size-4" />
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
