import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Search } from 'lucide-react';
import {
  Badge,
  Button,
  Checkbox,
  Input,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  cn,
} from '@repo/ui';
import type { AdminDevice } from '@/features/devices/types/deviceTypes';

interface RolloutDeviceSelectionTableProps {
  devices: AdminDevice[];
  selectedIds?: string[];
  onSelectionChange?: (ids: string[]) => void;
  readOnly?: boolean;
}

export function RolloutDeviceSelectionTable({
  devices,
  selectedIds = [],
  onSelectionChange,
  readOnly = false,
}: RolloutDeviceSelectionTableProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  const filtered = useMemo(() => {
    return devices.filter(d =>
      d.deviceCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (d.hardwareType && d.hardwareType.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  }, [devices, searchTerm]);

  const paginated = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filtered.slice(start, start + itemsPerPage);
  }, [filtered, currentPage]);

  const totalPages = Math.ceil(filtered.length / itemsPerPage);

  const allPageSelected = useMemo(() => {
    if (paginated.length === 0) return false;
    return paginated.every(d => selectedIds.includes(d._id));
  }, [paginated, selectedIds]);

  const somePageSelected = useMemo(() => {
    return paginated.some(d => selectedIds.includes(d._id)) && !allPageSelected;
  }, [paginated, selectedIds, allPageSelected]);

  function handleSelectAll(checked: boolean) {
    if (!onSelectionChange) return;
    const paginatedIds = paginated.map(d => d._id);
    if (checked) {
      onSelectionChange(Array.from(new Set([...selectedIds, ...paginatedIds])));
    } else {
      onSelectionChange(selectedIds.filter(id => !paginatedIds.includes(id)));
    }
  }

  function handleToggleOne(id: string) {
    if (!onSelectionChange) return;
    if (selectedIds.includes(id)) {
      onSelectionChange(selectedIds.filter(x => x !== id));
    } else {
      onSelectionChange([...selectedIds, id]);
    }
  }

  return (
    <div className="space-y-3 pt-1">
      <div className="flex items-center gap-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Cihaz kodu veya donanım tipi ara..."
            value={searchTerm}
            onChange={e => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            className="h-9 pl-9 text-sm"
          />
        </div>
        {!readOnly && (
          <div className="text-xs text-muted-foreground ml-auto">
            {selectedIds.length} / {devices.length} cihaz seçili
          </div>
        )}
      </div>

      <div className="rounded-md border bg-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/30">
              {!readOnly && (
                <TableHead className="w-10">
                  <Checkbox
                    checked={
                      allPageSelected ? true : somePageSelected ? 'indeterminate' : false
                    }
                    onCheckedChange={(checked) => handleSelectAll(!!checked)}
                  />
                </TableHead>
              )}
              <TableHead className="text-xs font-semibold uppercase tracking-wider">Cihaz Kodu</TableHead>
              <TableHead className="text-xs font-semibold uppercase tracking-wider">Donanım Tipi</TableHead>
              <TableHead className="text-xs font-semibold uppercase tracking-wider">Mevcut Versiyon</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginated.length === 0 ? (
              <TableRow>
                <TableCell colSpan={readOnly ? 3 : 4} className="h-24 text-center text-sm text-muted-foreground">
                  Eşleşen cihaz bulunamadı.
                </TableCell>
              </TableRow>
            ) : (
              paginated.map(d => {
                const isSelected = selectedIds.includes(d._id);
                return (
                  <TableRow
                    key={d._id}
                    className={cn(
                      'transition-colors hover:bg-muted/20',
                      isSelected && 'bg-primary/5'
                    )}
                  >
                    {!readOnly && (
                      <TableCell>
                        <Checkbox
                          checked={isSelected}
                          onCheckedChange={() => handleToggleOne(d._id)}
                        />
                      </TableCell>
                    )}
                    <TableCell className="font-mono text-sm font-medium">{d.deviceCode}</TableCell>
                    <TableCell>
                      {d.hardwareType ? (
                        <Badge variant="secondary" className="font-normal text-xs">{d.hardwareType}</Badge>
                      ) : (
                        <span className="text-muted-foreground/60 text-xs">—</span>
                      )}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground">
                      {d.currentFirmwareVersion ? `v${d.currentFirmwareVersion}` : '—'}
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-1">
          <span className="text-xs text-muted-foreground">
            Sayfa {currentPage} / {totalPages} (Toplam {filtered.length} cihaz)
          </span>
          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(p => Math.max(p - 1, 1))}
              disabled={currentPage === 1}
              className="h-8 px-2"
            >
              <ChevronLeft className="size-4" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(p => Math.min(p + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="h-8 px-2"
            >
              <ChevronRight className="size-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
