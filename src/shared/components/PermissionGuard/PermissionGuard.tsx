import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../../contexts/AuthContext';

interface PermissionGuardProps {
  permission: string;
  children: ReactNode;
}

export function PermissionGuard({ permission, children }: PermissionGuardProps) {
  const { hasPermission } = useAuth();
  const { t } = useTranslation();

  if (!hasPermission(permission)) {
    return (
      <div
        className="permission-denied"
        style={{
          padding: 24,
          textAlign: 'center',
          color: '#6b7280',
          backgroundColor: '#f9fafb',
          borderRadius: 8,
          margin: 16,
        }}
        role="alert"
      >
        {t('common.permissionDenied')}
      </div>
    );
  }

  return <>{children}</>;
}
