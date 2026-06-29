import { firmwareDetailPath } from '@/routes/paths';
import { DataTable, PageHeader } from '@repo/ui';
import { useNavigate } from 'react-router-dom';
import { createFirmwareColumns } from '@/features/firmware/components/FirmwareColumns';
import { useFirmwareList } from '@/features/firmware/hooks/useFirmware';

/** OTA dagitim odakli gorunum — rollout firmware detay sayfasindan yapilir. */
export function OtaContainer() {
  const navigate = useNavigate();
  const { data: firmwares = [], isError } = useFirmwareList();

  const columns = createFirmwareColumns({
    onDetail: (fw) => navigate(firmwareDetailPath(fw._id)),
  });

  return (
    <div className="p-4 lg:p-6">
      <PageHeader
        title="OTA Guncellemeleri"
        description="Firmware surumlerini cihazlara dagitin. Detay sayfasindan rollout baslatin."
      />
      {isError ? (
        <p className="text-destructive">OTA listesi yuklenemedi.</p>
      ) : (
        <DataTable
          columns={columns}
          data={firmwares}
          emptyMessage="Henuz dagitilabilir firmware yok."
          searchPlaceholder="Surum ara..."
        />
      )}
    </div>
  );
}
