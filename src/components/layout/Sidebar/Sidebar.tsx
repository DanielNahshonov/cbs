import { useTranslation } from 'react-i18next';
import { useNavigate, useLocation } from 'react-router-dom';
import styles from './Sidebar.module.css';

interface MenuItem {
  path: string;
  label: string;
  icon?: string;
}

const Sidebar: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems: MenuItem[] = [
    { path: '/dashboard', label: t('nav.dashboard') },
    { path: '/clients', label: t('nav.clients') },
    { path: '/transactions', label: t('nav.transactions') },
    { path: '/payments', label: t('nav.payments') },
    { path: '/credit-cards', label: t('nav.creditCards') },
    { path: '/client-registration', label: t('nav.clientRegistration') },
    { path: '/loans', label: t('nav.loans') },
    { path: '/loan-products', label: t('nav.loanProducts') },
    { path: '/fees', label: t('nav.fees') },
    { path: '/fee-types', label: t('nav.feeTypes') },
  ];

  return (
    <aside className={styles.sidebar}>
      <div className={styles.logo}>
        <h2>MONOX</h2>
        <p className={styles.subtitle}>Core Banking</p>
      </div>
      
      <nav className={styles.nav}>
        {menuItems.map((item) => (
          <button
            key={item.path}
            className={`${styles.navItem} ${location.pathname === item.path ? styles.active : ''}`}
            onClick={() => navigate(item.path)}
          >
            {item.label}
          </button>
        ))}
      </nav>
    </aside>
  );
};

export default Sidebar;
