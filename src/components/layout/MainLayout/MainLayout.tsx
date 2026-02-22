import { useEffect } from 'react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, Outlet } from 'react-router-dom';
import Sidebar from '../Sidebar/Sidebar';
import LanguageSwitcher from '../../common/LanguageSwitcher/LanguageSwitcher';
import Button from '../../common/Button/Button';
import { useAuth } from '../../../contexts/AuthContext';
import styles from './MainLayout.module.css';

interface MainLayoutProps {
  children?: ReactNode;
}

const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  useEffect(() => {
    document.documentElement.dir = i18n.language === 'he' ? 'rtl' : 'ltr';
    document.documentElement.lang = i18n.language;
  }, [i18n.language]);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className={styles.layout}>
      <Sidebar />
      <main className={styles.main}>
        <header className={styles.header}>
          <div className={styles.headerContent}>
            <h1 className={styles.logo}>MONOX</h1>
            <div className={styles.headerActions}>
              {user && (
                <span className={styles.userName}>
                  {user.firstName} {user.lastName}
                </span>
              )}
              <LanguageSwitcher />
              <Button variant="outline" size="small" onClick={handleLogout}>
                {t('common.logout')}
              </Button>
            </div>
          </div>
        </header>
        <div className={styles.content}>
          {children ?? <Outlet />}
        </div>
      </main>
    </div>
  );
};

export default MainLayout;
