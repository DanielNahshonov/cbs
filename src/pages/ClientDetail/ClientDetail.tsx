import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams, useNavigate } from 'react-router-dom';
import MainLayout from '../../components/layout/MainLayout/MainLayout';
import Modal from '../../components/common/Modal/Modal';
import Button from '../../components/common/Button/Button';
import Input from '../../components/common/Input/Input';
import styles from './ClientDetail.module.css';

interface ClientDetail {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  idNumber: string;
  address: string;
  status: 'active' | 'blocked' | 'closed';
  accounts: Array<{
    id: string;
    accountNumber: string;
    type: string;
    balance: number;
    currency: string;
  }>;
  cards: Array<{
    id: string;
    cardNumber: string;
    type: string;
    status: 'active' | 'blocked' | 'expired';
  }>;
  assignedFees: Array<{
    id: string;
    name: string;
    nameHe: string;
    type: string;
  }>;
  totalBalance: number;
  createdAt: string;
}

export type ClientTransactionType =
  | 'internal_bank'
  | 'israeli_bank'
  | 'international'
  | 'credit_card'
  | 'cash_withdrawal'
  | 'cash_deposit';

interface ClientTransaction {
  id: string;
  type: ClientTransactionType;
  amount: number;
  currency: string;
  description: string;
  date: string;
  status: 'pending' | 'completed' | 'failed' | 'cancelled';
  accountNumber?: string;
  counterParty?: string;
  country?: string;
  fee?: number;
}

const ClientDetail: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [client, setClient] = useState<ClientDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [isFeeModalOpen, setIsFeeModalOpen] = useState(false);
  const [availableFees, setAvailableFees] = useState<Array<{ id: string; name: string; nameHe: string; type: string }>>([]);
  const [feeSearch, setFeeSearch] = useState('');
  const [clientTransactions, setClientTransactions] = useState<ClientTransaction[]>([]);
  const [transactionTypeFilter, setTransactionTypeFilter] = useState<string>('all');
  const [isAssignCardModalOpen, setIsAssignCardModalOpen] = useState(false);
  const [assignCardId, setAssignCardId] = useState('');

  useEffect(() => {
    // Mock data - will be replaced with API call
    const mockClient: ClientDetail = {
      id: id || '1',
      firstName: 'יואב',
      lastName: 'כהן',
      email: 'yoav.cohen@example.com',
      phone: '+972-50-123-4567',
      idNumber: '123456789',
      address: 'רחוב הרצל 15, תל אביב',
      status: 'active',
      accounts: [
        {
          id: '1',
          accountNumber: '40817810099910004312',
          type: 'checking',
          balance: 150000,
          currency: 'ILS',
        },
        {
          id: '2',
          accountNumber: '40817810099910004313',
          type: 'savings',
          balance: 500000,
          currency: 'ILS',
        },
      ],
      cards: [
        {
          id: '1',
          cardNumber: '4111111111111111',
          type: 'debit',
          status: 'active',
        },
        {
          id: '2',
          cardNumber: '5555555555554444',
          type: 'credit',
          status: 'active',
        },
      ],
      assignedFees: [
        {
          id: '1',
          name: 'Transfer Fee',
          nameHe: 'עמלת העברה',
          type: 'transfer',
        },
        {
          id: '3',
          name: 'Card Service Fee',
          nameHe: 'עמלת שירות כרטיס',
          type: 'card_service',
        },
      ],
      totalBalance: 650000,
      createdAt: '2023-01-15',
    };

    setTimeout(() => {
      setClient(mockClient);
      setLoading(false);
    }, 500);

    // Mock available fees
    const mockAvailableFees = [
      { id: '1', name: 'Transfer Fee', nameHe: 'עמלת העברה', type: 'transfer' },
      { id: '2', name: 'International Transfer Fee', nameHe: 'עמלת העברה בינלאומית', type: 'international_transfer' },
      { id: '3', name: 'Card Service Fee', nameHe: 'עמלת שירות כרטיס', type: 'card_service' },
      { id: '4', name: 'Withdrawal Fee', nameHe: 'עמלת משיכה', type: 'withdrawal' },
    ];
    setAvailableFees(mockAvailableFees);

    // Mock transactions for this client
    const mockTransactions: ClientTransaction[] = [
      {
        id: 'tx1',
        type: 'internal_bank',
        amount: -5000,
        currency: 'ILS',
        description: 'העברה פנימית לחשבון חיסכון',
        date: '2026-02-16T09:00:00Z',
        status: 'completed',
        accountNumber: '40817810099910004313',
        counterParty: 'Self (savings)',
      },
      {
        id: 'tx2',
        type: 'israeli_bank',
        amount: -12000,
        currency: 'ILS',
        description: 'העברה לבנק לאומי',
        date: '2026-02-15T14:30:00Z',
        status: 'completed',
        counterParty: 'Leumi Bank - 123456',
      },
      {
        id: 'tx3',
        type: 'international',
        amount: -350,
        currency: 'USD',
        description: 'Amazon purchase',
        date: '2026-02-14T11:20:00Z',
        status: 'completed',
        country: 'USA',
        fee: 12,
      },
      {
        id: 'tx4',
        type: 'credit_card',
        amount: -890,
        currency: 'ILS',
        description: 'תשלום בכרטיס אשראי - סופרמרקט',
        date: '2026-02-13T18:45:00Z',
        status: 'completed',
      },
      {
        id: 'tx5',
        type: 'cash_withdrawal',
        amount: -1000,
        currency: 'ILS',
        description: 'משיכת מזומן - כספומט',
        date: '2026-02-12T16:00:00Z',
        status: 'completed',
        accountNumber: '40817810099910004312',
      },
      {
        id: 'tx6',
        type: 'cash_deposit',
        amount: 50000,
        currency: 'ILS',
        description: 'הפקדת מזומן - סניף',
        date: '2026-02-11T10:15:00Z',
        status: 'completed',
        accountNumber: '40817810099910004312',
      },
      {
        id: 'tx7',
        type: 'internal_bank',
        amount: 45000,
        currency: 'ILS',
        description: 'תשלום משכורת',
        date: '2026-02-10T08:00:00Z',
        status: 'completed',
        counterParty: 'Employer Ltd',
      },
      {
        id: 'tx8',
        type: 'credit_card',
        amount: -2100,
        currency: 'ILS',
        description: 'תשלום דלק',
        date: '2026-02-09T07:30:00Z',
        status: 'completed',
      },
    ];
    setClientTransactions(mockTransactions);
  }, [id]);

  const filteredTransactions = clientTransactions.filter(
    (tx) => transactionTypeFilter === 'all' || tx.type === transactionTypeFilter
  );

  const handleRemoveFee = (feeId: string) => {
    if (client) {
      setClient({
        ...client,
        assignedFees: client.assignedFees.filter((f) => f.id !== feeId),
      });
    }
  };

  const handleAddFee = (feeId: string) => {
    if (client) {
      const fee = availableFees.find((f) => f.id === feeId);
      if (fee && !client.assignedFees.find((f) => f.id === feeId)) {
        setClient({
          ...client,
          assignedFees: [...client.assignedFees, fee],
        });
      }
      setIsFeeModalOpen(false);
      setFeeSearch('');
    }
  };

  const filteredAvailableFees = availableFees.filter(
    (fee) =>
      !client?.assignedFees.find((af) => af.id === fee.id) &&
      (fee.name.toLowerCase().includes(feeSearch.toLowerCase()) ||
        fee.nameHe.includes(feeSearch))
  );

  const handleBlockCard = (cardId: string) => {
    if (client && window.confirm(t('creditCards.confirmBlock'))) {
      setClient({
        ...client,
        cards: client.cards.map((c) =>
          c.id === cardId ? { ...c, status: 'blocked' as const } : c
        ),
      });
    }
  };

  const handleUnblockCard = (cardId: string) => {
    if (client) {
      setClient({
        ...client,
        cards: client.cards.map((c) =>
          c.id === cardId ? { ...c, status: 'active' as const } : c
        ),
      });
    }
  };

  const handleAssignCreditCard = () => {
    if (client && assignCardId) {
      setClient({
        ...client,
        cards: [
          ...client.cards,
          {
            id: assignCardId,
            cardNumber: '9999888877776666',
            type: 'credit',
            status: 'active',
          },
        ],
      });
      setIsAssignCardModalOpen(false);
      setAssignCardId('');
    }
  };

  const availableCardsForAssign = [
    { id: 'new1', cardNumber: '9999888877776666', product: 'Standard' },
    { id: 'new2', cardNumber: '9999888877775555', product: 'Gold' },
  ];

  const formatAmount = (amount: number, currency: string) => {
    return new Intl.NumberFormat('he-IL', {
      style: 'currency',
      currency: currency,
    }).format(amount);
  };

  const formatAccountNumber = (number: string) => {
    return number.replace(/(\d{4})(?=\d)/g, '$1 ');
  };

  if (loading) {
    return (
      <MainLayout>
        <div className={styles.container}>
          <div className={styles.loading}>{t('common.loading')}</div>
        </div>
      </MainLayout>
    );
  }

  if (!client) {
    return (
      <MainLayout>
        <div className={styles.container}>
          <div className={styles.empty}>
            <p>{t('clientDetail.notFound')}</p>
            <Button onClick={() => navigate('/clients')}>{t('common.back')}</Button>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className={styles.container}>
        <div className={styles.header}>
          <Button variant="outline" onClick={() => navigate('/clients')}>
            {t('common.back')}
          </Button>
          <h1>
            {client.firstName} {client.lastName}
          </h1>
        </div>

        <div className={styles.content}>
          <div className={styles.section}>
            <h2>{t('clientDetail.personalInfo')}</h2>
            <div className={styles.infoGrid}>
              <div className={styles.infoItem}>
                <label>{t('clientDetail.email')}</label>
                <p>{client.email}</p>
              </div>
              <div className={styles.infoItem}>
                <label>{t('clientDetail.phone')}</label>
                <p>{client.phone}</p>
              </div>
              <div className={styles.infoItem}>
                <label>{t('clientDetail.idNumber')}</label>
                <p>{client.idNumber}</p>
              </div>
              <div className={styles.infoItem}>
                <label>{t('clientDetail.address')}</label>
                <p>{client.address}</p>
              </div>
              <div className={styles.infoItem}>
                <label>{t('clientDetail.statusLabel')}</label>
                <span className={`${styles.status} ${styles[client.status]}`}>
                  {t(`clients.status.${client.status}`)}
                </span>
              </div>
              <div className={styles.infoItem}>
                <label>{t('clientDetail.registered')}</label>
                <p>{new Date(client.createdAt).toLocaleDateString()}</p>
              </div>
            </div>
          </div>

          <div className={styles.section}>
            <h2>{t('clientDetail.accounts')}</h2>
            <div className={styles.accountsGrid}>
              {client.accounts.map((account) => (
                <div key={account.id} className={styles.accountCard}>
                  <div className={styles.accountHeader}>
                    <h3>
                      {account.type === 'checking' && t('accounts.typeChecking')}
                      {account.type === 'savings' && t('accounts.typeSavings')}
                      {account.type === 'deposit' && t('accounts.typeDeposit')}
                    </h3>
                    <span className={styles.accountNumber}>
                      {formatAccountNumber(account.accountNumber)}
                    </span>
                  </div>
                  <div className={styles.balance}>
                    {formatAmount(account.balance, account.currency)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className={styles.section}>
            <div className={styles.sectionHeader}>
              <h2>{t('clientDetail.cards')}</h2>
              <Button
                variant="primary"
                size="small"
                onClick={() => setIsAssignCardModalOpen(true)}
              >
                {t('clientDetail.assignCreditCard')}
              </Button>
            </div>
            <div className={styles.cardsGrid}>
              {client.cards.map((card) => (
                <div key={card.id} className={styles.cardCard}>
                  <div className={styles.cardType}>
                    {card.type === 'debit' ? t('cards.debit') : t('cards.credit')}
                  </div>
                  <div className={styles.cardNumber}>
                    **** **** **** {card.cardNumber.slice(-4)}
                  </div>
                  <span className={`${styles.status} ${styles[card.status]}`}>
                    {t(`creditCards.status.${card.status}`)}
                  </span>
                  {(card.status === 'active' || card.status === 'blocked') && (
                    <div className={styles.cardActions}>
                      {card.status === 'active' ? (
                        <Button
                          variant="danger"
                          size="small"
                          onClick={() => handleBlockCard(card.id)}
                        >
                          {t('creditCards.block')}
                        </Button>
                      ) : (
                        <Button
                          variant="primary"
                          size="small"
                          onClick={() => handleUnblockCard(card.id)}
                        >
                          {t('creditCards.unblock')}
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
            <Modal
              isOpen={isAssignCardModalOpen}
              onClose={() => {
                setIsAssignCardModalOpen(false);
                setAssignCardId('');
              }}
              title={t('clientDetail.assignCreditCard')}
              size="small"
            >
              <div className={styles.modalForm}>
                <label>
                  {t('creditCards.selectCard')}
                  <select
                    className={styles.select}
                    value={assignCardId}
                    onChange={(e) => setAssignCardId(e.target.value)}
                  >
                    <option value="">{t('creditCards.selectCardPlaceholder')}</option>
                    {availableCardsForAssign.map((c) => (
                      <option key={c.id} value={c.id}>
                        **** **** **** {c.cardNumber.slice(-4)} ({c.product})
                      </option>
                    ))}
                  </select>
                </label>
                <div className={styles.modalActions}>
                  <Button variant="primary" onClick={handleAssignCreditCard}>
                    {t('creditCards.assign')}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setIsAssignCardModalOpen(false);
                      setAssignCardId('');
                    }}
                  >
                    {t('common.cancel')}
                  </Button>
                </div>
              </div>
            </Modal>
          </div>

          <div className={styles.section}>
            <div className={styles.sectionHeader}>
              <h2>{t('clientDetail.assignedFees')}</h2>
              <Button variant="primary" size="small" onClick={() => setIsFeeModalOpen(true)}>
                {t('clientDetail.addFee')}
              </Button>
            </div>
            {client.assignedFees.length > 0 ? (
              <div className={styles.feesList}>
                {client.assignedFees.map((fee) => (
                  <div key={fee.id} className={styles.feeItem}>
                    <div>
                      <strong>{i18n.language === 'he' ? fee.nameHe : fee.name}</strong>
                      <span className={styles.feeType}>{t(`fees.type.${fee.type}`)}</span>
                    </div>
                    <Button
                      variant="danger"
                      size="small"
                      onClick={() => handleRemoveFee(fee.id)}
                    >
                      {t('clientDetail.removeFee')}
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <p className={styles.noFees}>{t('clientDetail.noFees')}</p>
            )}
          </div>

          <div className={styles.section}>
            <h2>{t('clientDetail.transactions')}</h2>
            <div className={styles.transactionFilters}>
              <label>{t('clientDetail.filterByType')}</label>
              <select
                className={styles.filterSelect}
                value={transactionTypeFilter}
                onChange={(e) => setTransactionTypeFilter(e.target.value)}
              >
                <option value="all">{t('clientDetail.transactionFilterAll')}</option>
                <option value="internal_bank">{t('clientDetail.transactionType.internal_bank')}</option>
                <option value="israeli_bank">{t('clientDetail.transactionType.israeli_bank')}</option>
                <option value="international">{t('clientDetail.transactionType.international')}</option>
                <option value="credit_card">{t('clientDetail.transactionType.credit_card')}</option>
                <option value="cash_withdrawal">{t('clientDetail.transactionType.cash_withdrawal')}</option>
                <option value="cash_deposit">{t('clientDetail.transactionType.cash_deposit')}</option>
              </select>
            </div>
            {filteredTransactions.length > 0 ? (
              <div className={styles.transactionsTableWrapper}>
                <table className={styles.transactionsTable}>
                  <thead>
                    <tr>
                      <th>{t('clientDetail.txDate')}</th>
                      <th>{t('clientDetail.txType')}</th>
                      <th>{t('clientDetail.txDescription')}</th>
                      <th>{t('clientDetail.txAmount')}</th>
                      <th>{t('clientDetail.txStatus')}</th>
                      <th>{t('clientDetail.txFee')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredTransactions.map((tx) => (
                      <tr key={tx.id}>
                        <td>{new Date(tx.date).toLocaleString()}</td>
                        <td>
                          <span className={styles.txTypeBadge}>
                            {t(`clientDetail.transactionType.${tx.type}`)}
                          </span>
                          {tx.country && (
                            <span className={styles.txCountry}> ({tx.country})</span>
                          )}
                        </td>
                        <td>{tx.description}</td>
                        <td className={tx.amount >= 0 ? styles.amountIn : styles.amountOut}>
                          {tx.amount >= 0 ? '+' : ''}
                          {formatAmount(tx.amount, tx.currency)}
                        </td>
                        <td>
                          <span className={`${styles.status} ${styles[tx.status]}`}>
                            {t(`transactions.status.${tx.status}`)}
                          </span>
                        </td>
                        <td>{tx.fee != null ? formatAmount(tx.fee, tx.currency) : '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className={styles.noFees}>{t('clientDetail.noTransactions')}</p>
            )}
          </div>

          <div className={styles.section}>
            <div className={styles.summaryCard}>
              <h3>{t('clientDetail.totalBalance')}</h3>
              <p className={styles.totalAmount}>{formatAmount(client.totalBalance, 'ILS')}</p>
            </div>
          </div>
        </div>

        {/* Add Fee Modal */}
        <Modal
          isOpen={isFeeModalOpen}
          onClose={() => {
            setIsFeeModalOpen(false);
            setFeeSearch('');
          }}
          title={t('clientDetail.addFee')}
          size="medium"
        >
          <div className={styles.feeModalContent}>
            <Input
              placeholder={t('clientDetail.searchFee')}
              value={feeSearch}
              onChange={(e) => setFeeSearch(e.target.value)}
            />
            <div className={styles.availableFeesList}>
              {filteredAvailableFees.map((fee) => (
                <div
                  key={fee.id}
                  className={styles.feeItem}
                  onClick={() => handleAddFee(fee.id)}
                >
                  <div>
                    <strong>{i18n.language === 'he' ? fee.nameHe : fee.name}</strong>
                    <span className={styles.feeType}>{t(`fees.type.${fee.type}`)}</span>
                  </div>
                  <Button variant="primary" size="small">
                    {t('clientDetail.add')}
                  </Button>
                </div>
              ))}
              {filteredAvailableFees.length === 0 && (
                <p className={styles.noFees}>{t('clientDetail.noAvailableFees')}</p>
              )}
            </div>
          </div>
        </Modal>
      </div>
    </MainLayout>
  );
};

export default ClientDetail;
