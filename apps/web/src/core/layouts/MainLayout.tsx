import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Home, Beef, Cpu, LineChart, LogOut } from 'lucide-react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

const navItems = [
  { to: '/farms', label: 'Çiftlikler', icon: Home },
  { to: '/animals', label: 'Hayvanlar', icon: Beef },
  { to: '/devices', label: 'Cihazlar', icon: Cpu },
  { to: '/telemetry', label: 'Telemetri', icon: LineChart },
];

export function MainLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <div className="flex min-h-screen bg-neutral-50">
      <aside className="flex w-60 flex-col border-r bg-white">
        <div className="flex h-16 items-center gap-2 border-b px-6">
          <Beef className="h-6 w-6" />
          <span className="text-lg font-semibold">AnimalOT</span>
        </div>
        <nav className="flex-1 space-y-1 p-3">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                  isActive ? 'bg-neutral-900 text-white' : 'text-neutral-700 hover:bg-neutral-100',
                )
              }
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t p-3">
          <div className="mb-2 px-3 text-sm text-neutral-500">
            {user?.firstName} {user?.lastName}
          </div>
          <Button variant="ghost" className="w-full justify-start gap-3" onClick={handleLogout}>
            <LogOut className="h-4 w-4" />
            Çıkış
          </Button>
        </div>
      </aside>
      <main className="flex-1 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}
