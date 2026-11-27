import { ROUTES } from '@/routes/paths';
import { PAGE_HEADERS } from '@/lib/adminCopy';
import { Card, CardContent, CardHeader, CardTitle, PageHeader } from '@repo/ui';
import { Building2, Cpu, LifeBuoy } from 'lucide-react';
import { Link } from 'react-router-dom';

const modules = [
  {
    title: 'Partnerler',
    description: 'Onay, API anahtarı ve cihaz atama',
    icon: Building2,
    to: ROUTES.partners,
  },
  {
    title: 'Cihazlar',
    description: 'Kütük, konfigürasyon ve firmware',
    icon: Cpu,
    to: ROUTES.devices,
  },
  {
    title: 'Destek',
    description: 'Partner destek talepleri',
    icon: LifeBuoy,
    to: ROUTES.tickets,
  },
];

export function DashboardContainer() {
  return (
    <div className="p-4 lg:p-6">
      <PageHeader
        title={PAGE_HEADERS.dashboard}
        description="AnimaIOT yönetim paneline hoş geldiniz."
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {modules.map((mod) => (
          <Link key={mod.to} to={mod.to}>
            <Card className="transition-colors hover:bg-muted/50">
              <CardHeader className="flex flex-row items-center gap-3 space-y-0">
                <div className="flex size-10 items-center justify-center rounded-md bg-muted">
                  <mod.icon className="size-5" />
                </div>
                <CardTitle className="text-base">{mod.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">{mod.description}</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
