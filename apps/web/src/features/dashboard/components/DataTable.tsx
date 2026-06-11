import { useMemo, useState } from 'react';
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  useReactTable,
  type ColumnDef,
} from '@tanstack/react-table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AnimalStatusBadge } from '@/features/animals/components/AnimalStatusBadge';
import type { Animal, AnimalStatus } from '@/features/animals/types/animalTypes';

const columns: ColumnDef<Animal>[] = [
  {
    accessorKey: 'earTag',
    header: 'Küpe No',
    cell: ({ row }) => <span className="font-medium">{row.original.earTag}</span>,
  },
  {
    accessorKey: 'name',
    header: 'İsim',
    cell: ({ row }) => row.original.name || '—',
  },
  {
    accessorKey: 'animalType',
    header: 'Tip',
    cell: ({ row }) => row.original.animalType,
  },
  {
    accessorKey: 'breed',
    header: 'Irk',
    cell: ({ row }) => row.original.breed,
  },
  {
    accessorKey: 'status',
    header: 'Durum',
    cell: ({ row }) => <AnimalStatusBadge status={row.original.status} />,
  },
];

type StatusFilter = 'all' | AnimalStatus;

function filterAnimals(animals: Animal[], status: StatusFilter) {
  if (status === 'all') return animals;
  return animals.filter((animal) => animal.status === status);
}

interface DashboardDataTableProps {
  animals: Animal[];
  activeFarmName?: string;
}

export function DataTable({ animals, activeFarmName }: DashboardDataTableProps) {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const filteredAnimals = useMemo(
    () => filterAnimals(animals, statusFilter),
    [animals, statusFilter],
  );

  const table = useReactTable({
    data: filteredAnimals,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: 10 } },
  });

  const counts = {
    all: animals.length,
    active: animals.filter((animal) => animal.status === 'active').length,
    sick: animals.filter((animal) => animal.status === 'sick').length,
    sold: animals.filter((animal) => animal.status === 'sold').length,
    dead: animals.filter((animal) => animal.status === 'dead').length,
  };

  return (
    <Tabs
      value={statusFilter}
      onValueChange={(value) => setStatusFilter(value as StatusFilter)}
      className="w-full flex-col justify-start gap-6"
    >
      <div className="flex items-center justify-between px-4 lg:px-6">
        <div>
          <h2 className="text-base font-medium">Hayvanlar</h2>
          <p className="text-sm text-muted-foreground">
            {activeFarmName ?? 'Çiftlik seçilmedi'} · {filteredAnimals.length} kayıt
          </p>
        </div>
        <TabsList>
          <TabsTrigger value="all">
            Tümü <Badge variant="secondary">{counts.all}</Badge>
          </TabsTrigger>
          <TabsTrigger value="active">
            Aktif <Badge variant="secondary">{counts.active}</Badge>
          </TabsTrigger>
          <TabsTrigger value="sick">
            Hasta <Badge variant="secondary">{counts.sick}</Badge>
          </TabsTrigger>
        </TabsList>
      </div>

      <TabsContent value={statusFilter} className="flex flex-col gap-4 px-4 lg:px-6">
        <div className="overflow-hidden rounded-lg border">
          <Table>
            <TableHeader className="bg-muted">
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map((header) => (
                    <TableHead key={header.id}>
                      {header.isPlaceholder
                        ? null
                        : flexRender(header.column.columnDef.header, header.getContext())}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {table.getRowModel().rows.length ? (
                table.getRowModel().rows.map((row) => (
                  <TableRow key={row.id}>
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id}>
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={columns.length} className="h-24 text-center text-muted-foreground">
                    Bu filtrede hayvan bulunamadı.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        <div className="flex items-center justify-between">
          <div className="hidden text-sm text-muted-foreground lg:block">
            Sayfa {table.getState().pagination.pageIndex + 1} / {table.getPageCount() || 1}
          </div>
          <div className="flex items-center gap-2">
            <Label htmlFor="rows-per-page" className="text-sm font-medium">
              Satır
            </Label>
            <Select
              value={`${table.getState().pagination.pageSize}`}
              onValueChange={(value) => table.setPageSize(Number(value))}
            >
              <SelectTrigger size="sm" className="w-20" id="rows-per-page">
                <SelectValue />
              </SelectTrigger>
              <SelectContent side="top">
                {[10, 20, 30].map((pageSize) => (
                  <SelectItem key={pageSize} value={`${pageSize}`}>
                    {pageSize}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              variant="outline"
              size="sm"
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
            >
              Önceki
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
            >
              Sonraki
            </Button>
          </div>
        </div>
      </TabsContent>
    </Tabs>
  );
}
