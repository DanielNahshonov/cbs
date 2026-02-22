import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../contexts/AuthContext';
import { ROUTES, type RouteConfig } from '../config/routes';

export interface MenuItem {
  path: string;
  label: string;
  children?: MenuItem[];
}

function canAccess(route: RouteConfig, hasPermission: (p: string) => boolean, hasAnyPermission: (p: string[]) => boolean): boolean {
  if (!route.permission && !route.anyOf) return true;
  if (route.permission) return hasPermission(route.permission);
  if (route.anyOf) return hasAnyPermission(route.anyOf);
  return false;
}

const NO_MENU_PATHS = ['/login', '/mfa', '/settings/profile'];

function buildMenuItems(routes: RouteConfig[], t: (k: string) => string, hasPermission: (p: string) => boolean, hasAnyPermission: (p: string[]) => boolean): MenuItem[] {
  const result: MenuItem[] = [];
  for (const r of routes) {
    if (NO_MENU_PATHS.includes(r.path)) continue;
    if (!canAccess(r, hasPermission, hasAnyPermission)) continue;
    const label = t(r.labelKey);
    if (r.children && r.children.length > 0) {
      const childItems = buildMenuItems(r.children, t, hasPermission, hasAnyPermission);
      if (childItems.length > 0) {
        result.push({ path: r.path, label, children: childItems });
      }
    } else {
      result.push({ path: r.path, label });
    }
  }
  return result;
}

export function useMenuItems(): MenuItem[] {
  const { t } = useTranslation();
  const { hasPermission, hasAnyPermission } = useAuth();
  return useMemo(
    () => buildMenuItems(ROUTES, t, hasPermission, hasAnyPermission),
    [t, hasPermission, hasAnyPermission]
  );
}
