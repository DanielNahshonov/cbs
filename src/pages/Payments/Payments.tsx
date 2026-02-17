import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import MainLayout from '../../components/layout/MainLayout/MainLayout';
import Input from '../../components/common/Input/Input';
import styles from './Payments.module.css';

interface Payment {
  id: string;
  clientId: string;
  clientName: string;
  accountId: string;
  accountNumber: string;
  category: string;
  recipient: string;
  amount: number;
  currency: string;
  description: string;
  date: string;
  status: 'completed' | 'pending' | 'failed';
  referenceNumber?: string;
}

const Payments: React.FC = () => {
  const { t } = useTranslation();
  const [payments, setPayments] = useState<Payment[]>([]);
  const [filteredPayments, setFilteredPayments] = useState<Payment[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('all');

  useEffect(() => {
    // Mock data
    const mockPayments: Payment[] = [
      {
        id: '1',
        clientId: '1',
        clientName: 'יואב כהן',
        accountId: '1',
        accountNumber: '40817810099910004312',
        category: 'utilities',
        recipient: 'חברת החשמל',
        amount: 1250,
        currency: 'ILS',
        description: 'תשלום חשבון חשמל',
        date: '2026-02-15T10:00:00Z',
        status: 'completed',
        referenceNumber: 'REF-123456',
      },
      {
        id: '2',
        clientId: '2',
        clientName: 'שרה לוי',
        accountId: '2',
        accountNumber: '40817810099910004313',
        category: 'mobile',
        recipient: 'פלאפון',
        amount: 89,
        currency: 'ILS',
        description: 'תשלום חשבון טלפון',
        date: '2026-02-14T14:30:00Z',
        status: 'completed',
        referenceNumber: 'REF-123457',
      },
      {
        id: '3',
        clientId: '1',
        clientName: 'יואב כהן',
        accountId: '1',
        accountNumber: '40817810099910004312',
        category: 'taxes',
        recipient: 'רשות המיסים',
        amount: 5000,
        currency: 'ILS',
        description: 'תשלום מס',
        date: '2026-02-13T09:15:00Z',
        status: 'pending',
        referenceNumber: 'REF-123458',
      },
      {
        id: '4',
        clientId: '2',
        clientName: 'שרה לוי',
        accountId: '2',
        accountNumber: '40817810099910004313',
        category: 'utilities',
        recipient: 'מי גולן',
        amount: 350,
        currency: 'ILS',
        description: 'תשלום חשבון מים',
        date: '2026-02-12T11:20:00Z',
        status: 'completed',
        referenceNumber: 'REF-123459',
      },
    ];
    
    setPayments(mockPayments);
    setFilteredPayments(mockPayments);
  }, []);

  useEffect(() => {
    let filtered = payments;

    if (searchTerm) {
      filtered = filtered.filter(
        (payment) =>
          payment.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          payment.recipient.toLowerCase().includes(searchTerm.toLowerCase()) ||
          payment.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
          payment.referenceNumber?.includes(searchTerm)
      );
    }

    if (filterCategory !== 'all') {
      filtered = filtered.filter((payment) => payment.category === filterCategory);
    }

    setFilteredPayments(filtered);
  }, [searchTerm, filterCategory, payments]);

  const formatAmount = (amount: number, currency: string) => {
    return new Intl.NumberFormat('he-IL', {
      style: 'currency',
      currency: currency,
    }).format(amount);
  };

  const getCategoryLabel = (category: string) => {
    const categories: Record<string, string> = {
      utilities: t('payments.category.utilities'),
      mobile: t('payments.category.mobile'),
      taxes: t('payments.category.taxes'),
      internet: t('payments.category.internet'),
      tv: t('payments.category.tv'),
      other: t('payments.category.other'),
    };
    return categories[category] || category;
  };

  return (
    <MainLayout>
      <div className={styles.container}>
        <div className={styles.header}>
          <h1>{t('payments.title')}</h1>
          <div className={styles.filters}>
            <Input
              placeholder={t('payments.searchPlaceholder')}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <select
              className={styles.select}
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
            >
              <option value="all">{t('payments.filterAllCategories')}</option>
              <option value="utilities">{t('payments.category.utilities')}</option>
              <option value="mobile">{t('payments.category.mobile')}</option>
              <option value="taxes">{t('payments.category.taxes')}</option>
              <option value="internet">{t('payments.category.internet')}</option>
              <option value="tv">{t('payments.category.tv')}</option>
              <option value="other">{t('payments.category.other')}</option>
            </select>
          </div>
        </div>

        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>{t('payments.date')}</th>
                <th>{t('payments.client')}</th>
                <th>{t('payments.account')}</th>
                <th>{t('payments.categoryLabel')}</th>
                <th>{t('payments.recipient')}</th>
                <th>{t('payments.description')}</th>
                <th>{t('payments.amount')}</th>
                <th>{t('payments.reference')}</th>
                <th>{t('payments.statusLabel')}</th>
              </tr>
            </thead>
            <tbody>
              {filteredPayments.map((payment) => (
                <tr key={payment.id}>
                  <td>{new Date(payment.date).toLocaleString()}</td>
                  <td>{payment.clientName}</td>
                  <td className={styles.accountNumber}>{payment.accountNumber}</td>
                  <td>{getCategoryLabel(payment.category)}</td>
                  <td>{payment.recipient}</td>
                  <td>{payment.description}</td>
                  <td className={styles.amount}>{formatAmount(payment.amount, payment.currency)}</td>
                  <td className={styles.reference}>{payment.referenceNumber || '-'}</td>
                  <td>
                    <span className={`${styles.status} ${styles[payment.status]}`}>
                      {t(`payments.status.${payment.status}`)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredPayments.length === 0 && (
          <div className={styles.empty}>
            <p>{t('payments.noPayments')}</p>
          </div>
        )}
      </div>
    </MainLayout>
  );
};

export default Payments;
