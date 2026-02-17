import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import MainLayout from '../../components/layout/MainLayout/MainLayout';
import Input from '../../components/common/Input/Input';
import styles from './Fees.module.css';

interface Fee {
  id: string;
  clientId: string;
  clientName: string;
  transactionId?: string;
  type: 'transfer' | 'international_transfer' | 'withdrawal' | 'card_service' | 'loan' | 'other';
  amount: number;
  currency: string;
  description: string;
  date: string;
}

const Fees: React.FC = () => {
  const { t } = useTranslation();
  const [fees, setFees] = useState<Fee[]>([]);
  const [filteredFees, setFilteredFees] = useState<Fee[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<string>('all');

  useEffect(() => {
    // Mock data
    const mockFees: Fee[] = [
      {
        id: '1',
        clientId: '1',
        clientName: 'יואב כהן',
        transactionId: '3',
        type: 'international_transfer',
        amount: 250,
        currency: 'ILS',
        description: 'עמלה על העברה בינלאומית',
        date: '2026-02-10T12:00:00Z',
      },
      {
        id: '2',
        clientId: '2',
        clientName: 'שרה לוי',
        transactionId: '5',
        type: 'card_service',
        amount: 50,
        currency: 'ILS',
        description: 'עמלת שירות כרטיס',
        date: '2026-02-12T10:00:00Z',
      },
      {
        id: '3',
        clientId: '1',
        clientName: 'יואב כהן',
        transactionId: '4',
        type: 'transfer',
        amount: 10,
        currency: 'ILS',
        description: 'עמלה על העברה',
        date: '2026-02-13T09:00:00Z',
      },
      {
        id: '4',
        clientId: '3',
        clientName: 'דוד ישראל',
        type: 'loan',
        amount: 500,
        currency: 'ILS',
        description: 'עמלת הלוואה',
        date: '2026-02-01T08:00:00Z',
      },
      {
        id: '5',
        clientId: '2',
        clientName: 'שרה לוי',
        transactionId: '6',
        type: 'withdrawal',
        amount: 15,
        currency: 'ILS',
        description: 'עמלה על משיכה',
        date: '2026-02-14T15:30:00Z',
      },
    ];
    
    setFees(mockFees);
    setFilteredFees(mockFees);
  }, []);

  useEffect(() => {
    let filtered = fees;

    if (searchTerm) {
      filtered = filtered.filter(
        (fee) =>
          fee.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          fee.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
          fee.transactionId?.includes(searchTerm)
      );
    }

    if (filterType !== 'all') {
      filtered = filtered.filter((fee) => fee.type === filterType);
    }

    setFilteredFees(filtered);
  }, [searchTerm, filterType, fees]);

  const formatAmount = (amount: number, currency: string) => {
    return new Intl.NumberFormat('he-IL', {
      style: 'currency',
      currency: currency,
    }).format(amount);
  };

  const getTypeLabel = (type: string) => {
    const types: Record<string, string> = {
      transfer: t('fees.type.transfer'),
      international_transfer: t('fees.type.internationalTransfer'),
      withdrawal: t('fees.type.withdrawal'),
      card_service: t('fees.type.cardService'),
      loan: t('fees.type.loan'),
      other: t('fees.type.other'),
    };
    return types[type] || type;
  };

  const totalFees = filteredFees.reduce((sum, fee) => sum + fee.amount, 0);

  return (
    <MainLayout>
      <div className={styles.container}>
        <div className={styles.header}>
          <h1>{t('fees.title')}</h1>
          <div className={styles.filters}>
            <Input
              placeholder={t('fees.searchPlaceholder')}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <select
              className={styles.select}
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
            >
              <option value="all">{t('fees.filterAllTypes')}</option>
              <option value="transfer">{t('fees.type.transfer')}</option>
              <option value="international_transfer">{t('fees.type.internationalTransfer')}</option>
              <option value="withdrawal">{t('fees.type.withdrawal')}</option>
              <option value="card_service">{t('fees.type.cardService')}</option>
              <option value="loan">{t('fees.type.loan')}</option>
              <option value="other">{t('fees.type.other')}</option>
            </select>
          </div>
        </div>

        <div className={styles.stats}>
          <div className={styles.statCard}>
            <h3>{t('fees.totalFees')}</h3>
            <p>{formatAmount(totalFees, 'ILS')}</p>
          </div>
          <div className={styles.statCard}>
            <h3>{t('fees.totalCount')}</h3>
            <p>{filteredFees.length}</p>
          </div>
          <div className={styles.statCard}>
            <h3>{t('fees.averageFee')}</h3>
            <p>
              {filteredFees.length > 0
                ? formatAmount(totalFees / filteredFees.length, 'ILS')
                : formatAmount(0, 'ILS')}
            </p>
          </div>
        </div>

        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>{t('fees.date')}</th>
                <th>{t('fees.client')}</th>
                <th>{t('fees.typeLabel')}</th>
                <th>{t('fees.description')}</th>
                <th>{t('fees.transactionId')}</th>
                <th>{t('fees.amount')}</th>
              </tr>
            </thead>
            <tbody>
              {filteredFees.map((fee) => (
                <tr key={fee.id}>
                  <td>{new Date(fee.date).toLocaleString()}</td>
                  <td>{fee.clientName}</td>
                  <td>{getTypeLabel(fee.type)}</td>
                  <td>{fee.description}</td>
                  <td className={styles.transactionId}>
                    {fee.transactionId || '-'}
                  </td>
                  <td className={styles.amount}>{formatAmount(fee.amount, fee.currency)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredFees.length === 0 && (
          <div className={styles.empty}>
            <p>{t('fees.noFees')}</p>
          </div>
        )}
      </div>
    </MainLayout>
  );
};

export default Fees;
