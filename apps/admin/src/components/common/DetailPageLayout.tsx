import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@repo/ui';

interface DetailPageLayoutProps {
  title: string;
  badge?: React.ReactNode;
  actions?: React.ReactNode;
  backTo: string;
  sidebar: React.ReactNode;
  children: React.ReactNode;
}

export function DetailPageLayout({
  title,
  badge,
  actions,
  backTo,
  sidebar,
  children,
}: DetailPageLayoutProps) {
  const navigate = useNavigate();

  return (
    <div className="p-6 lg:p-8">
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate(backTo)}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <h1 className="text-xl font-semibold">{title}</h1>
        {badge}
        {actions && <div className="ml-auto flex flex-wrap gap-2">{actions}</div>}
      </div>

      <div className="flex flex-col gap-6 lg:flex-row">
        <aside className="flex w-full shrink-0 flex-col gap-6 lg:w-80">{sidebar}</aside>
        <main className="flex min-w-0 flex-1 flex-col gap-6">{children}</main>
      </div>
    </div>
  );
}
