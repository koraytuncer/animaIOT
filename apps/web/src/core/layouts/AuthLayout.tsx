import { Outlet } from 'react-router-dom';
import { Beef } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

/**
 * Giriş / kayıt sayfaları için ortalanmış kart düzeni.
 * Başlık her route tarafından <Outlet context> yerine sabit verilir.
 */
export function AuthLayout({ title }: { title: string }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-neutral-50 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-3">
          <div className="flex items-center gap-2">
            <Beef className="h-6 w-6" />
            <span className="text-lg font-semibold">AnimalOT</span>
          </div>
          <CardTitle className="text-2xl">{title}</CardTitle>
        </CardHeader>
        <CardContent>
          <Outlet />
        </CardContent>
      </Card>
    </div>
  );
}
