import { PageHeader } from '@repo/ui';

export function DashboardContainer() {
  return (
    <div className="p-4 lg:p-6">
      <PageHeader
        title="Genel Bakış"
        description="Admin paneline hoş geldiniz. Buraya yönetim modüllerini ekleyebilirsiniz."
      />
      <div className="rounded-lg border border-dashed p-12 text-center text-muted-foreground">
        Henüz içerik yok — ilk modülünüzü eklemeye hazır.
      </div>
    </div>
  );
}
