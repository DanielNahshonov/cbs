import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { accountsApi } from '../../services/api/accounts';
import type { Account } from '../../types';
import Button from '../../components/common/Button/Button';
import styles from './Accounts.module.css';

const Accounts: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadAccounts = async () => {
      try {
        const data = await accountsApi.getAccounts();
        setAccounts(data);
      } catch (error) {
        console.error('Failed to load accounts:', error);
      } finally {
        setLoading(false);
      }
    };
    loadAccounts();
  }, []);

  const formatAccountNumber = (number: string) => {
    return number.replace(/(\d{4})(?=\d)/g, '$1 ');
  };

  const formatBalance = (amount: number, currency: string) => {
    return new Intl.NumberFormat('he-IL', {
      style: 'currency',
      currency: currency,
    }).format(amount);
  };

  const getAccountTypeLabel = (type: string) => {
    const types: Record<string, string> = {
      checking: t('accounts.typeChecking'),
      savings: t('accounts.typeSavings'),
      deposit: t('accounts.typeDeposit'),
    };
    return types[type] || type;
  };

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.loading}>{t('common.loading')}</div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1>{t('accounts.title')}</h1>
        <Button variant="primary" onClick={() => navigate('/cards')}>
          {t('accounts.viewCards')}
        </Button>
      </div>

      <div className={styles.accountsGrid}>
        {accounts.map((account) => (
          <div key={account.id} className={styles.accountCard}>
            <div className={styles.accountHeader}>
              <h3>{getAccountTypeLabel(account.type)}</h3>
              <span className={`${styles.status} ${styles[account.status]}`}>
                {t(`accounts.status.${account.status}`)}
              </span>
            </div>
            
            <div className={styles.accountNumber}>
              {formatAccountNumber(account.accountNumber)}
            </div>
            
            <div className={styles.balance}>
              {formatBalance(account.balance, account.currency)}
            </div>
            
            <div className={styles.accountActions}>
              <Button
                variant="outline"
                size="small"
                onClick={() => navigate(`/accounts/${account.id}`)}
              >
                {t('accounts.viewDetails')}
              </Button>
            </div>
          </div>
        ))}
      </div>

      {accounts.length === 0 && (
        <div className={styles.empty}>
          <p>{t('accounts.noAccounts')}</p>
        </div>
      )}
    </div>
  );
};

export default Accounts;
