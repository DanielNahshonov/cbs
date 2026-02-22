import { useTranslation } from 'react-i18next';
import styles from './EmptyState.module.css';

interface EmptyStateProps {
  message?: string;
  className?: string;
}

export function EmptyState({ message, className = '' }: EmptyStateProps) {
  const { t } = useTranslation();
  return (
    <div className={`${styles.empty} ${className}`} role="status">
      <p className={styles.text}>{message ?? t('common.emptyState')}</p>
    </div>
  );
}
