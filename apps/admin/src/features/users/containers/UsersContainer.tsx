import { PageHeader } from '@repo/ui';

export function UsersContainer() {
  return (
    <div className="p-4 lg:p-6">
      <PageHeader
        title="Kullanıcılar"
        description="Kullanıcı yönetimi modülü için yer tutucu."
      />
      <div className="rounded-lg border border-dashed p-12 text-center text-muted-foreground">
        Kullanıcı listesi buraya gelecek.
      </div>
    </div>
  );
}
