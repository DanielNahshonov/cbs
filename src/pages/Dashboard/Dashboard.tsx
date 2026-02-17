import { useTranslation } from 'react-i18next';
import MainLayout from '../../components/layout/MainLayout/MainLayout';
import styles from './Dashboard.module.css';

const Dashboard: React.FC = () => {
  const { t } = useTranslation();

  return (
    <MainLayout>
      <div className={styles.dashboard}>
        <h1 className={styles.pageTitle}>{t('dashboard.title')}</h1>
        <div className={styles.content}>
          <div className={styles.statsGrid}>
            <div className={styles.statCard}>
              <h3>{t('dashboard.totalClients')}</h3>
              <p className={styles.statValue}>1,247</p>
            </div>
            
            <div className={styles.statCard}>
              <h3>{t('dashboard.totalTransactions')}</h3>
              <p className={styles.statValue}>45,892</p>
            </div>
            
            <div className={styles.statCard}>
              <h3>{t('dashboard.totalPayments')}</h3>
              <p className={styles.statValue}>12,345</p>
            </div>
            
            <div className={styles.statCard}>
              <h3>{t('dashboard.totalCreditCards')}</h3>
              <p className={styles.statValue}>3,456</p>
            </div>
            
            <div className={styles.statCard}>
              <h3>{t('dashboard.totalLoans')}</h3>
              <p className={styles.statValue}>892</p>
            </div>
            
            <div className={styles.statCard}>
              <h3>{t('dashboard.totalBalance')}</h3>
              <p className={styles.statValue}>₪2,450,000,000</p>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default Dashboard;
