import { ROUTES } from '@/routes/paths';
import { NAV_GROUPS } from '@/lib/adminCopy';
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@repo/ui';
import { NavLink, useLocation } from 'react-router-dom';

export function NavMain() {
  const { pathname } = useLocation();

  function isActive(url: string) {
    if (url === ROUTES.home) return pathname === ROUTES.home;
    return pathname.startsWith(url);
  }

  return (
    <>
      {NAV_GROUPS.map((group, index) => (
        <SidebarGroup key={group.label} className={index === 0 ? 'mt-8' : ''}>
          <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
          <SidebarMenu>
            {group.items.map((item) => (
              <SidebarMenuItem key={item.url}>
                <SidebarMenuButton
                  asChild
                  isActive={isActive(item.url)}
                  tooltip={item.title}
                >
                  <NavLink to={item.url}>
                    <item.icon />
                    <span>{item.title}</span>
                  </NavLink>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
      ))}
    </>
  );
}
