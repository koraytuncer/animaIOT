import type { ReactNode } from 'react';
import { Check, ChevronsUpDown, Globe, LogOut, User } from 'lucide-react';
import { Avatar, AvatarFallback } from '../avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '../dropdown-menu';
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar } from '../sidebar';

/** Ad soyaddan iki harfli avatar kısaltması üretir. */
export function nameInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) return `${parts[0]![0]}${parts[1]![0]}`.toUpperCase();
  return name.slice(0, 2).toUpperCase() || '?';
}

export interface UserMenuLanguage {
  code: string;
  label: string;
  flag: string;
}

interface SidebarUserMenuProps {
  name: string;
  email: string;
  /** Hesap/ayarlar bağlantısı. */
  account: { label: string; onSelect: () => void };
  /** Verilirse dil seçici alt menüsü gösterilir (çok dilli paneller). */
  language?: {
    label: string;
    current: string;
    options: readonly UserMenuLanguage[];
    onChange: (code: string) => void;
  };
  logout: { label: string; onSelect: () => void };
  /** Menüye panele özel ek öğeler. */
  children?: ReactNode;
}

/**
 * Sidebar altındaki kullanıcı kutusu: avatar + ad/e-posta; menüde hesap, dil ve çıkış.
 * Web (bireysel + partner) ve admin panellerinin ortak bileşeni — metinler çağırandan gelir.
 */
export function SidebarUserMenu({
  name,
  email,
  account,
  language,
  logout,
  children,
}: SidebarUserMenuProps) {
  const { isMobile } = useSidebar();
  const initials = nameInitials(name);

  const identity = (
    <>
      <Avatar className="size-8 rounded-lg">
        <AvatarFallback className="rounded-lg">{initials}</AvatarFallback>
      </Avatar>
      <div className="grid flex-1 text-left text-sm leading-tight">
        <span className="truncate font-medium">{name}</span>
        <span className="truncate text-xs text-muted-foreground">{email}</span>
      </div>
    </>
  );

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size="lg"
              className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
            >
              {identity}
              <ChevronsUpDown className="ml-auto" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg"
            side={isMobile ? 'bottom' : 'right'}
            align="end"
            sideOffset={4}
          >
            <DropdownMenuLabel className="p-0 font-normal">
              <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">{identity}</div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={account.onSelect}>
              <User />
              {account.label}
            </DropdownMenuItem>
            {children}
            {language && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuSub>
                  <DropdownMenuSubTrigger>
                    <Globe />
                    {language.label}
                  </DropdownMenuSubTrigger>
                  <DropdownMenuSubContent>
                    {language.options.map((option) => (
                      <DropdownMenuItem
                        key={option.code}
                        onClick={() => language.onChange(option.code)}
                      >
                        <img src={option.flag} alt="" className="size-4 rounded-sm object-cover" />
                        {option.label}
                        {language.current === option.code && <Check className="ml-auto size-4" />}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuSubContent>
                </DropdownMenuSub>
              </>
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={logout.onSelect}>
              <LogOut />
              {logout.label}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
