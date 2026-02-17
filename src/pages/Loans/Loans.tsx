import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import MainLayout from '../../components/layout/MainLayout/MainLayout';
import Input from '../../components/common/Input/Input';
import styles from './Loans.module.css';

interface Loan {
  id: string;
  clientId: string;
  clientName: string;
  accountId: string;
  accountNumber: string;
  amount: number;
  remainingAmount: number;
  interestRate: number;
  monthlyPayment: number;
  nextPaymentDate: string;
  startDate: string;
  endDate: string;
  status: 'active' | 'paid' | 'overdue';
  totalPaid: number;
  paymentsCount: number;
  totalPayments: number;
}

const Loans: React.FC = () => {
  const { t } = useTranslation();
  const [loans, setLoans] = useState<Loan[]>([]);
  const [filteredLoans, setFilteredLoans] = useState<Loan[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  useEffect(() => {
    // Mock data
    const mockLoans: Loan[] = [
      {
        id: '1',
        clientId: '1',
        clientName: 'יואב כהן',
        accountId: '1',
        accountNumber: '40817810099910004312',
        amount: 1000000,
        remainingAmount: 750000,
        interestRate: 12.5,
        monthlyPayment: 25000,
        nextPaymentDate: '2026-03-01',
        startDate: '2025-01-01',
        endDate: '2027-01-01',
        status: 'active',
        totalPaid: 250000,
        paymentsCount: 10,
        totalPayments: 24,
      },
      {
        id: '2',
        clientId: '2',
        clientName: 'שרה לוי',
        accountId: '2',
        accountNumber: '40817810099910004313',
        amount: 500000,
        remainingAmount: 200000,
        interestRate: 10.8,
        monthlyPayment: 15000,
        nextPaymentDate: '2026-03-05',
        startDate: '2024-06-01',
        endDate: '2026-06-01',
        status: 'active',
        totalPaid: 300000,
        paymentsCount: 20,
        totalPayments: 24,
      },
      {
        id: '3',
        clientId: '3',
        clientName: 'דוד ישראל',
        accountId: '3',
        accountNumber: '40817810099910004314',
        amount: 2000000,
        remainingAmount: 1800000,
        interestRate: 15.2,
        monthlyPayment: 50000,
        nextPaymentDate: '2026-02-20',
        startDate: '2025-02-01',
        endDate: '2027-02-01',
        status: 'overdue',
        totalPaid: 200000,
        paymentsCount: 4,
        totalPayments: 24,
      },
    ];
    
    setLoans(mockLoans);
    setFilteredLoans(mockLoans);
  }, []);

  useEffect(() => {
    let filtered = loans;

    if (searchTerm) {
      filtered = filtered.filter(
        (loan) =>
          loan.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          loan.accountNumber.includes(searchTerm)
      );
    }

    if (filterStatus !== 'all') {
      filtered = filtered.filter((loan) => loan.status === filterStatus);
    }

    setFilteredLoans(filtered);
  }, [searchTerm, filterStatus, loans]);

  const formatAmount = (amount: number) => {
    return new Intl.NumberFormat('he-IL', {
      style: 'currency',
      currency: 'ILS',
    }).format(amount);
  };

  const getProgressPercentage = (paid: number, total: number) => {
    return Math.round((paid / total) * 100);
  };

  return (
    <MainLayout>
      <div className={styles.container}>
        <div className={styles.header}>
          <h1>{t('loans.title')}</h1>
          <div className={styles.filters}>
            <Input
              placeholder={t('loans.searchPlaceholder')}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <select
              className={styles.select}
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
            >
              <option value="all">{t('loans.filterAllStatuses')}</option>
              <option value="active">{t('loans.status.active')}</option>
              <option value="paid">{t('loans.status.paid')}</option>
              <option value="overdue">{t('loans.status.overdue')}</option>
            </select>
          </div>
        </div>

        <div className={styles.stats}>
          <div className={styles.statCard}>
            <h3>{t('loans.totalLoans')}</h3>
            <p>{loans.length}</p>
          </div>
          <div className={styles.statCard}>
            <h3>{t('loans.totalAmount')}</h3>
            <p>{formatAmount(loans.reduce((sum, loan) => sum + loan.amount, 0))}</p>
          </div>
          <div className={styles.statCard}>
            <h3>{t('loans.totalRemaining')}</h3>
            <p>{formatAmount(loans.reduce((sum, loan) => sum + loan.remainingAmount, 0))}</p>
          </div>
          <div className={styles.statCard}>
            <h3>{t('loans.overdueLoans')}</h3>
            <p className={styles.overdue}>
              {loans.filter((loan) => loan.status === 'overdue').length}
            </p>
          </div>
        </div>

        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>{t('loans.client')}</th>
                <th>{t('loans.account')}</th>
                <th>{t('loans.loanAmount')}</th>
                <th>{t('loans.remaining')}</th>
                <th>{t('loans.interestRate')}</th>
                <th>{t('loans.monthlyPayment')}</th>
                <th>{t('loans.nextPayment')}</th>
                <th>{t('loans.progress')}</th>
                <th>{t('loans.statusLabel')}</th>
              </tr>
            </thead>
            <tbody>
              {filteredLoans.map((loan) => {
                const progress = getProgressPercentage(loan.totalPaid, loan.amount);
                return (
                  <tr key={loan.id}>
                    <td>{loan.clientName}</td>
                    <td className={styles.accountNumber}>{loan.accountNumber}</td>
                    <td>{formatAmount(loan.amount)}</td>
                    <td className={styles.remaining}>{formatAmount(loan.remainingAmount)}</td>
                    <td>{loan.interestRate}%</td>
                    <td>{formatAmount(loan.monthlyPayment)}</td>
                    <td>{new Date(loan.nextPaymentDate).toLocaleDateString()}</td>
                    <td>
                      <div className={styles.progressBar}>
                        <div
                          className={styles.progressFill}
                          style={{ width: `${progress}%` }}
                        />
                        <span className={styles.progressText}>
                          {loan.paymentsCount}/{loan.totalPayments} ({progress}%)
                        </span>
                      </div>
                    </td>
                    <td>
                      <span className={`${styles.status} ${styles[loan.status]}`}>
                        {t(`loans.status.${loan.status}`)}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {filteredLoans.length === 0 && (
          <div className={styles.empty}>
            <p>{t('loans.noLoans')}</p>
          </div>
        )}
      </div>
    </MainLayout>
  );
};

export default Loans;
