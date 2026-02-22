import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../contexts/AuthContext';

interface RequirePermissionProps {
  permission?: string;
  anyOf?: string[];
  children: ReactNode;
  fallback?: ReactNode;
}

/**
 * Renders children only if the current user has the given permission (or any of anyOf).
 * Otherwise renders fallback or a default "Permission denied" message.
 */
export function RequirePermission({
  permission,
  anyOf,
  children,
  fallback,
}: RequirePermissionProps) {
  const { hasPermission, hasAnyPermission } = useAuth();
  const { t } = useTranslation();

  const allowed = permission
    ? hasPermission(permission)
    : anyOf
      ? hasAnyPermission(anyOf)
      : false;

  if (allowed) return <>{children}</>;

  if (fallback) return <>{fallback}</>;

  return (
    <div style={{ padding: 24, textAlign: 'center', color: '#666' }}>
      {t('common.permissionDenied', 'Permission denied')}
    </div>
  );
}
