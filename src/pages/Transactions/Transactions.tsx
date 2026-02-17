import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import MainLayout from '../../components/layout/MainLayout/MainLayout';
import Input from '../../components/common/Input/Input';
import styles from './Transactions.module.css';

interface Transaction {
  id: string;
  clientId: string;
  clientName: string;
  accountId: string;
  accountNumber: string;
  type: 'debit' | 'credit' | 'transfer' | 'payment' | 'fee';
  amount: number;
  currency: string;
  description: string;
  date: string;
  status: 'pending' | 'completed' | 'failed' | 'cancelled';
  fee?: number;
  country?: string;
  isInternational?: boolean;
}

const Transactions: React.FC = () => {
  const { t } = useTranslation();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [filteredTransactions, setFilteredTransactions] = useState<Transaction[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  useEffect(() => {
    // Mock data - will be replaced with API call
    const mockTransactions: Transaction[] = [
      {
        id: '1',
        clientId: '1',
        clientName: 'יואב כהן',
        accountId: '1',
        accountNumber: '40817810099910004312',
        type: 'credit',
        amount: 50000,
        currency: 'ILS',
        description: 'תשלום משכורת',
        date: '2026-02-15T10:00:00Z',
        status: 'completed',
      },
      {
        id: '2',
        clientId: '1',
        clientName: 'יואב כהן',
        accountId: '1',
        accountNumber: '40817810099910004312',
        type: 'debit',
        amount: -15000,
        currency: 'ILS',
        description: 'קנייה בחנות',
        date: '2026-02-14T15:30:00Z',
        status: 'completed',
        fee: 0,
      },
      {
        id: '3',
        clientId: '2',
        clientName: 'שרה לוי',
        accountId: '2',
        accountNumber: '40817810099910004313',
        type: 'debit',
        amount: -5000,
        currency: 'USD',
        description: 'קנייה בחו"ל',
        date: '2026-02-10T12:00:00Z',
        status: 'completed',
        fee: 250,
        country: 'USA',
        isInternational: true,
      },
      {
        id: '4',
        clientId: '1',
        clientName: 'יואב כהן',
        accountId: '1',
        accountNumber: '40817810099910004312',
        type: 'transfer',
        amount: -10000,
        currency: 'ILS',
        description: 'העברה לחשבון אחר',
        date: '2026-02-13T09:00:00Z',
        status: 'pending',
      },
      {
        id: '5',
        clientId: '2',
        clientName: 'שרה לוי',
        accountId: '2',
        accountNumber: '40817810099910004313',
        type: 'payment',
        amount: -2500,
        currency: 'ILS',
        description: 'תשלום חשבון חשמל',
        date: '2026-02-12T14:20:00Z',
        status: 'completed',
      },
    ];
    
    setTransactions(mockTransactions);
    setFilteredTransactions(mockTransactions);
  }, []);

  useEffect(() => {
    let filtered = transactions;

    if (searchTerm) {
      filtered = filtered.filter(
        (tx) =>
          tx.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          tx.accountNumber.includes(searchTerm) ||
          tx.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (filterType !== 'all') {
      filtered = filtered.filter((tx) => tx.type === filterType);
    }

    if (filterStatus !== 'all') {
      filtered = filtered.filter((tx) => tx.status === filterStatus);
    }

    setFilteredTransactions(filtered);
  }, [searchTerm, filterType, filterStatus, transactions]);

  const formatAmount = (amount: number, currency: string) => {
    const formatted = new Intl.NumberFormat('he-IL', {
      style: 'currency',
      currency: currency,
    }).format(Math.abs(amount));
    return amount < 0 ? `-${formatted}` : formatted;
  };

  const getTypeLabel = (type: string) => {
    const types: Record<string, string> = {
      debit: t('transactions.type.debit'),
      credit: t('transactions.type.credit'),
      transfer: t('transactions.type.transfer'),
      payment: t('transactions.type.payment'),
      fee: t('transactions.type.fee'),
    };
    return types[type] || type;
  };

  const getStatusLabel = (status: string) => {
    return t(`transactions.status.${status}`);
  };

  return (
    <MainLayout>
      <div className={styles.container}>
        <div className={styles.header}>
          <h1>{t('transactions.title')}</h1>
          <div className={styles.filters}>
            <Input
              placeholder={t('transactions.searchPlaceholder')}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <select
              className={styles.select}
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
            >
              <option value="all">{t('transactions.filterAllTypes')}</option>
              <option value="debit">{t('transactions.type.debit')}</option>
              <option value="credit">{t('transactions.type.credit')}</option>
              <option value="transfer">{t('transactions.type.transfer')}</option>
              <option value="payment">{t('transactions.type.payment')}</option>
              <option value="fee">{t('transactions.type.fee')}</option>
            </select>
            <select
              className={styles.select}
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
            >
              <option value="all">{t('transactions.filterAllStatuses')}</option>
              <option value="completed">{t('transactions.status.completed')}</option>
              <option value="pending">{t('transactions.status.pending')}</option>
              <option value="failed">{t('transactions.status.failed')}</option>
              <option value="cancelled">{t('transactions.status.cancelled')}</option>
            </select>
          </div>
        </div>

        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>{t('transactions.date')}</th>
                <th>{t('transactions.client')}</th>
                <th>{t('transactions.account')}</th>
                <th>{t('transactions.typeLabel')}</th>
                <th>{t('transactions.description')}</th>
                <th>{t('transactions.amount')}</th>
                <th>{t('transactions.fee')}</th>
                <th>{t('transactions.country')}</th>
                <th>{t('transactions.statusLabel')}</th>
              </tr>
            </thead>
            <tbody>
              {filteredTransactions.map((tx) => (
                <tr key={tx.id}>
                  <td>{new Date(tx.date).toLocaleString()}</td>
                  <td>{tx.clientName}</td>
                  <td className={styles.accountNumber}>{tx.accountNumber}</td>
                  <td>{getTypeLabel(tx.type)}</td>
                  <td>{tx.description}</td>
                  <td className={tx.amount < 0 ? styles.negative : styles.positive}>
                    {formatAmount(tx.amount, tx.currency)}
                  </td>
                  <td>{tx.fee ? formatAmount(tx.fee, tx.currency) : '-'}</td>
                  <td>
                    {tx.isInternational ? (
                      <span className={styles.international}>
                        {tx.country || 'International'}
                      </span>
                    ) : (
                      '-'
                    )}
                  </td>
                  <td>
                    <span className={`${styles.status} ${styles[tx.status]}`}>
                      {getStatusLabel(tx.status)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredTransactions.length === 0 && (
          <div className={styles.empty}>
            <p>{t('transactions.noTransactions')}</p>
          </div>
        )}
      </div>
    </MainLayout>
  );
};

export default Transactions;
