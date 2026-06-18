import { Outlet } from 'react-router-dom';
import { Beef } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AuthLottie } from '@/components/common/AuthLottie';

export function AuthLayout({ title }: { title: string }) {
  return (
    <div className="flex min-h-screen bg-neutral-50">
      {/* Sol — Form */}
      <div className="flex w-full items-center justify-center p-6 lg:w-1/2">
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

      {/* Sağ — Lottie (mobilde gizli) */}
      <div className="hidden items-center justify-center bg-neutral-50 lg:flex lg:w-1/2">
        <div className="w-full max-w-4xl px-8">
          <AuthLottie />
        </div>
      </div>
    </div>
  );
}
