import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import MainLayout from '../../components/layout/MainLayout/MainLayout';
import Modal from '../../components/common/Modal/Modal';
import Input from '../../components/common/Input/Input';
import Button from '../../components/common/Button/Button';
import styles from './CreditCards.module.css';

interface CreditCard {
  id: string;
  clientId: string;
  clientName: string;
  cardNumber: string;
  holderName: string;
  expiryDate: string;
  creditLimit: number;
  usedCredit: number;
  availableCredit: number;
  interestRate: number;
  minPayment: number;
  nextPaymentDate: string;
  status: 'active' | 'blocked' | 'expired';
  totalDebt: number;
}

type CardOrderStatus = 'pending' | 'in_production' | 'ready' | 'assigned' | 'cancelled';

interface CardOrder {
  id: string;
  clientId: string | null;
  clientName: string | null;
  productName: string;
  requestedAt: string;
  status: CardOrderStatus;
  cardId: string | null; // set when ready and assigned
}

const MOCK_CLIENTS = [
  { id: '1', name: 'יואב כהן' },
  { id: '2', name: 'שרה לוי' },
  { id: '3', name: 'דוד ישראל' },
];

const CreditCards: React.FC = () => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<'cards' | 'orders'>('cards');
  const [cards, setCards] = useState<CreditCard[]>([]);
  const [orders, setOrders] = useState<CardOrder[]>([]);
  const [filteredCards, setFilteredCards] = useState<CreditCard[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [orderForm, setOrderForm] = useState({ clientId: '', productName: 'Standard Credit Card' });
  const [assignForm, setAssignForm] = useState({ cardId: '', clientId: '' });

  useEffect(() => {
    const mockCards: CreditCard[] = [
      {
        id: '1',
        clientId: '1',
        clientName: 'יואב כהן',
        cardNumber: '5555555555554444',
        holderName: 'YOAV COHEN',
        expiryDate: '09/27',
        creditLimit: 300000,
        usedCredit: 50000,
        availableCredit: 250000,
        interestRate: 18.5,
        minPayment: 5000,
        nextPaymentDate: '2026-03-15',
        status: 'active',
        totalDebt: 50000,
      },
      {
        id: '2',
        clientId: '2',
        clientName: 'שרה לוי',
        cardNumber: '4111111111111111',
        holderName: 'SARA LEVI',
        expiryDate: '12/26',
        creditLimit: 150000,
        usedCredit: 120000,
        availableCredit: 30000,
        interestRate: 19.9,
        minPayment: 8000,
        nextPaymentDate: '2026-03-10',
        status: 'active',
        totalDebt: 120000,
      },
      {
        id: '3',
        clientId: '3',
        clientName: 'דוד ישראל',
        cardNumber: '4000000000000002',
        holderName: 'DAVID ISRAEL',
        expiryDate: '06/25',
        creditLimit: 500000,
        usedCredit: 450000,
        availableCredit: 50000,
        interestRate: 16.5,
        minPayment: 15000,
        nextPaymentDate: '2026-03-20',
        status: 'blocked',
        totalDebt: 450000,
      },
    ];
    const mockOrders: CardOrder[] = [
      {
        id: 'ord1',
        clientId: null,
        clientName: null,
        productName: 'Gold Credit Card',
        requestedAt: '2026-02-10T10:00:00Z',
        status: 'ready',
        cardId: null,
      },
      {
        id: 'ord2',
        clientId: '1',
        clientName: 'יואב כהן',
        productName: 'Standard Credit Card',
        requestedAt: '2026-02-14T14:00:00Z',
        status: 'in_production',
        cardId: null,
      },
      {
        id: 'ord3',
        clientId: '2',
        clientName: 'שרה לוי',
        productName: 'Platinum Credit Card',
        requestedAt: '2026-02-01T09:00:00Z',
        status: 'pending',
        cardId: null,
      },
    ];
    setCards(mockCards);
    setOrders(mockOrders);
    setFilteredCards(mockCards);
  }, []);

  useEffect(() => {
    if (searchTerm) {
      const filtered = cards.filter(
        (card) =>
          card.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          card.cardNumber.includes(searchTerm) ||
          card.holderName.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredCards(filtered);
    } else {
      setFilteredCards(cards);
    }
  }, [searchTerm, cards]);

  const maskCardNumber = (number: string) => {
    return '**** **** **** ' + number.slice(-4);
  };

  const formatAmount = (amount: number) => {
    return new Intl.NumberFormat('he-IL', {
      style: 'currency',
      currency: 'ILS',
    }).format(amount);
  };

  const getUtilizationPercentage = (used: number, limit: number) => {
    return limit > 0 ? Math.round((used / limit) * 100) : 0;
  };

  const handleBlockCard = (cardId: string) => {
    if (window.confirm(t('creditCards.confirmBlock'))) {
      setCards((prev) =>
        prev.map((c) => (c.id === cardId ? { ...c, status: 'blocked' as const } : c))
      );
    }
  };

  const handleUnblockCard = (cardId: string) => {
    setCards((prev) =>
      prev.map((c) => (c.id === cardId ? { ...c, status: 'active' as const } : c))
    );
  };

  const handleCreateOrder = () => {
    if (!orderForm.clientId) return;
    const client = MOCK_CLIENTS.find((c) => c.id === orderForm.clientId);
    setOrders((prev) => [
      ...prev,
      {
        id: 'ord' + Date.now(),
        clientId: orderForm.clientId,
        clientName: client?.name || null,
        productName: orderForm.productName,
        requestedAt: new Date().toISOString(),
        status: 'pending' as CardOrderStatus,
        cardId: null,
      },
    ]);
    setIsOrderModalOpen(false);
    setOrderForm({ clientId: '', productName: 'Standard Credit Card' });
  };

  const readyOrders = orders.filter((o) => o.status === 'ready');
  const assignableCards = cards; // in real app: cards not yet linked or from pool

  const handleAssignCard = () => {
    if (!assignForm.clientId || !assignForm.cardId) return;
    const card = cards.find((c) => c.id === assignForm.cardId);
    const client = MOCK_CLIENTS.find((c) => c.id === assignForm.clientId);
    if (card && client) {
      setCards((prev) =>
        prev.map((c) =>
          c.id === assignForm.cardId
            ? { ...c, clientId: assignForm.clientId, clientName: client.name }
            : c
        )
      );
      setOrders((prev) =>
        prev.map((o) =>
          o.id === assignForm.cardId ? { ...o, status: 'assigned' as CardOrderStatus } : o
        )
      );
    }
    setIsAssignModalOpen(false);
    setAssignForm({ cardId: '', clientId: '' });
  };

  const getOrderStatusLabel = (status: CardOrderStatus) => {
    return t(`creditCards.orderStatus.${status}`);
  };

  return (
    <MainLayout>
      <div className={styles.container}>
        <div className={styles.header}>
          <h1>{t('creditCards.title')}</h1>
          <div className={styles.headerActions}>
            <Button variant="primary" onClick={() => setIsOrderModalOpen(true)}>
              {t('creditCards.orderNew')}
            </Button>
            <Button variant="outline" onClick={() => setIsAssignModalOpen(true)}>
              {t('creditCards.assignToClient')}
            </Button>
            <div className={styles.search}>
              <Input
                placeholder={t('creditCards.searchPlaceholder')}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </div>

        <div className={styles.tabs}>
          <button
            className={`${styles.tab} ${activeTab === 'cards' ? styles.tabActive : ''}`}
            onClick={() => setActiveTab('cards')}
          >
            {t('creditCards.tabCards')}
          </button>
          <button
            className={`${styles.tab} ${activeTab === 'orders' ? styles.tabActive : ''}`}
            onClick={() => setActiveTab('orders')}
          >
            {t('creditCards.tabOrders')} ({orders.length})
          </button>
        </div>

        <div className={styles.stats}>
          <div className={styles.statCard}>
            <h3>{t('creditCards.totalCards')}</h3>
            <p>{cards.length}</p>
          </div>
          <div className={styles.statCard}>
            <h3>{t('creditCards.totalDebt')}</h3>
            <p>{formatAmount(cards.reduce((sum, card) => sum + card.totalDebt, 0))}</p>
          </div>
          <div className={styles.statCard}>
            <h3>{t('creditCards.totalCreditLimit')}</h3>
            <p>{formatAmount(cards.reduce((sum, card) => sum + card.creditLimit, 0))}</p>
          </div>
        </div>

        {activeTab === 'cards' && (
          <>
            <div className={styles.tableWrapper}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>{t('creditCards.client')}</th>
                    <th>{t('creditCards.cardNumber')}</th>
                    <th>{t('creditCards.creditLimit')}</th>
                    <th>{t('creditCards.usedCredit')}</th>
                    <th>{t('creditCards.availableCredit')}</th>
                    <th>{t('creditCards.utilization')}</th>
                    <th>{t('creditCards.interestRate')}</th>
                    <th>{t('creditCards.minPayment')}</th>
                    <th>{t('creditCards.nextPayment')}</th>
                    <th>{t('creditCards.statusLabel')}</th>
                    <th>{t('creditCards.actions')}</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCards.map((card) => {
                    const utilization = getUtilizationPercentage(
                      card.usedCredit,
                      card.creditLimit
                    );
                    return (
                      <tr key={card.id}>
                        <td>{card.clientName}</td>
                        <td className={styles.cardNumber}>{maskCardNumber(card.cardNumber)}</td>
                        <td>{formatAmount(card.creditLimit)}</td>
                        <td className={styles.used}>{formatAmount(card.usedCredit)}</td>
                        <td className={styles.available}>{formatAmount(card.availableCredit)}</td>
                        <td>
                          <div className={styles.utilizationBar}>
                            <div
                              className={`${styles.utilizationFill} ${
                                utilization > 80
                                  ? styles.high
                                  : utilization > 50
                                    ? styles.medium
                                    : styles.low
                              }`}
                              style={{ width: `${utilization}%` }}
                            />
                            <span className={styles.utilizationText}>{utilization}%</span>
                          </div>
                        </td>
                        <td>{card.interestRate}%</td>
                        <td>{formatAmount(card.minPayment)}</td>
                        <td>{new Date(card.nextPaymentDate).toLocaleDateString()}</td>
                        <td>
                          <span className={`${styles.status} ${styles[card.status]}`}>
                            {t(`creditCards.status.${card.status}`)}
                          </span>
                        </td>
                        <td>
                          <div className={styles.rowActions}>
                            {card.status === 'active' ? (
                              <Button
                                variant="danger"
                                size="small"
                                onClick={() => handleBlockCard(card.id)}
                              >
                                {t('creditCards.block')}
                              </Button>
                            ) : card.status === 'blocked' ? (
                              <Button
                                variant="primary"
                                size="small"
                                onClick={() => handleUnblockCard(card.id)}
                              >
                                {t('creditCards.unblock')}
                              </Button>
                            ) : null}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {filteredCards.length === 0 && (
              <div className={styles.empty}>
                <p>{t('creditCards.noCards')}</p>
              </div>
            )}
          </>
        )}

        {activeTab === 'orders' && (
          <div className={styles.tableWrapper}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>{t('creditCards.orderId')}</th>
                  <th>{t('creditCards.client')}</th>
                  <th>{t('creditCards.product')}</th>
                  <th>{t('creditCards.orderDate')}</th>
                  <th>{t('creditCards.orderStatusLabel')}</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td>{order.id}</td>
                    <td>{order.clientName || '-'}</td>
                    <td>{order.productName}</td>
                    <td>{new Date(order.requestedAt).toLocaleDateString()}</td>
                    <td>
                      <span
                        className={`${styles.orderStatus} ${styles['orderStatus_' + order.status]}`}
                      >
                        {getOrderStatusLabel(order.status)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <Modal
          isOpen={isOrderModalOpen}
          onClose={() => setIsOrderModalOpen(false)}
          title={t('creditCards.orderNew')}
          size="medium"
        >
          <div className={styles.modalForm}>
            <label>
              {t('creditCards.selectClient')}
              <select
                className={styles.select}
                value={orderForm.clientId}
                onChange={(e) => setOrderForm({ ...orderForm, clientId: e.target.value })}
              >
                <option value="">{t('creditCards.selectClientPlaceholder')}</option>
                {MOCK_CLIENTS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              {t('creditCards.product')}
              <select
                className={styles.select}
                value={orderForm.productName}
                onChange={(e) => setOrderForm({ ...orderForm, productName: e.target.value })}
              >
                <option value="Standard Credit Card">Standard Credit Card</option>
                <option value="Gold Credit Card">Gold Credit Card</option>
                <option value="Platinum Credit Card">Platinum Credit Card</option>
              </select>
            </label>
            <div className={styles.modalActions}>
              <Button variant="primary" onClick={handleCreateOrder}>
                {t('creditCards.submitOrder')}
              </Button>
              <Button variant="outline" onClick={() => setIsOrderModalOpen(false)}>
                {t('common.cancel')}
              </Button>
            </div>
          </div>
        </Modal>

        <Modal
          isOpen={isAssignModalOpen}
          onClose={() => setIsAssignModalOpen(false)}
          title={t('creditCards.assignToClient')}
          size="medium"
        >
          <div className={styles.modalForm}>
            <label>
              {t('creditCards.selectCard')}
              <select
                className={styles.select}
                value={assignForm.cardId}
                onChange={(e) => setAssignForm({ ...assignForm, cardId: e.target.value })}
              >
                <option value="">{t('creditCards.selectCardPlaceholder')}</option>
                {assignableCards.map((c) => (
                  <option key={c.id} value={c.id}>
                    {maskCardNumber(c.cardNumber)} ({c.clientName})
                  </option>
                ))}
              </select>
            </label>
            <label>
              {t('creditCards.selectClient')}
              <select
                className={styles.select}
                value={assignForm.clientId}
                onChange={(e) => setAssignForm({ ...assignForm, clientId: e.target.value })}
              >
                <option value="">{t('creditCards.selectClientPlaceholder')}</option>
                {MOCK_CLIENTS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
            <div className={styles.modalActions}>
              <Button variant="primary" onClick={handleAssignCard}>
                {t('creditCards.assign')}
              </Button>
              <Button variant="outline" onClick={() => setIsAssignModalOpen(false)}>
                {t('common.cancel')}
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    </MainLayout>
  );
};

export default CreditCards;
