import type { ColumnDef } from '@tanstack/react-table';
import { TableRowActions } from '@/components/common/TableRowActions';
import { formatFarmLocation } from '@/features/cities/types/cityTaxonomyTypes';
import type { CityTaxonomy } from '@/features/cities/types/cityTaxonomyTypes';
import type { Farm } from '../types/farmTypes';
import i18n from '@/core/i18n';

interface FarmColumnsDeps {
  cityTaxonomy?: CityTaxonomy;
  onEdit: (farm: Farm) => void;
  onDelete: (id: string) => void;
}

export function createFarmColumns({
  cityTaxonomy,
  onEdit,
  onDelete,
}: FarmColumnsDeps): ColumnDef<Farm>[] {
  return [
    {
      accessorKey: 'name',
      header: i18n.t('farms:name'),
      cell: ({ row }) => <span className="font-medium">{row.original.name}</span>,
    },
    {
      id: 'location',
      header: i18n.t('farms:location'),
      cell: ({ row }) =>
        formatFarmLocation(
          cityTaxonomy,
          row.original.cityId,
          row.original.districtId,
        ),
    },
    {
      id: 'actions',
      header: i18n.t('common:table.actions'),
      meta: { headerClassName: 'text-right', cellClassName: 'text-right' },
      cell: ({ row }) => (
        <TableRowActions
          onEdit={() => onEdit(row.original)}
          onDelete={() => onDelete(row.original._id)}
        />
      ),
    },
  ];
}
