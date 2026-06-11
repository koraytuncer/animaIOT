import { Outlet } from 'react-router-dom';
import { Beef } from 'lucide-react';
import { AppSidebar } from '@/components/sidebar/AppSidebar';
import { NavUser } from '@/components/common/NavUser';
import { Separator } from '@/components/ui/separator';
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from '@/components/ui/sidebar';

export function MainLayout() {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        {/* px-8: sayfa içerikleri p-8 kullanıyor, sağ kenar hizası birebir aynı olmalı */}
        <header className="flex h-16 shrink-0 items-center justify-between border-b bg-white px-8">
          <div className="flex items-center gap-2">
            <SidebarTrigger className="-ml-2" />
            <Separator orientation="vertical" className="mr-1 data-[orientation=vertical]:h-4" />
            <Beef className="h-5 w-5" />
            <span className="font-semibold">AnimalOT</span>
          </div>
          <NavUser />
        </header>
        <main className="flex-1 overflow-auto bg-neutral-50">
          <Outlet />
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
