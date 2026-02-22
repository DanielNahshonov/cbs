import type { ReactNode } from 'react';
import styles from './EntityHeader.module.css';

export interface EntityHeaderBadge {
  label: string;
  color?: string;
}

interface EntityHeaderProps {
  title: string;
  subtitle?: string;
  status?: string;
  badges?: EntityHeaderBadge[];
  actions?: ReactNode;
}

export function EntityHeader({
  title,
  subtitle,
  status,
  badges = [],
  actions,
}: EntityHeaderProps) {
  return (
    <header className={styles.header}>
      <div className={styles.left}>
        <h1 className={styles.title}>{title}</h1>
        {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
        <div className={styles.badges}>
          {status && (
            <span className={styles.statusBadge} data-status={status}>
              {status}
            </span>
          )}
          {badges.map((b, i) => (
            <span
              key={i}
              className={styles.badge}
              style={b.color ? { backgroundColor: b.color, color: '#fff' } : undefined}
            >
              {b.label}
            </span>
          ))}
        </div>
      </div>
      {actions && <div className={styles.actions}>{actions}</div>}
    </header>
  );
}
