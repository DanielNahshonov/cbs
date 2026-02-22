import type { ReactNode } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { RequirePermission } from './RequirePermission';

interface RouteGuardProps {
  permission?: string;
  anyOf?: string[];
  children: ReactNode;
}

/**
 * Protects a route: renders children only if user has the required permission(s).
 * Use inside RequireAuth so the user is already authenticated.
 */
export function RouteGuard({ permission, anyOf, children }: RouteGuardProps) {
  const { hasPermission, hasAnyPermission } = useAuth();

  const allowed = permission
    ? hasPermission(permission)
    : anyOf
      ? hasAnyPermission(anyOf)
      : true;

  if (!allowed) {
    return (
      <RequirePermission permission={permission} anyOf={anyOf}>
        {null}
      </RequirePermission>
    );
  }

  return <>{children}</>;
}
