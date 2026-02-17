import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { accountsApi } from '../../services/api/accounts';
import type { Card } from '../../types';
import Button from '../../components/common/Button/Button';
import styles from './Cards.module.css';

const Cards: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [debitCards, setDebitCards] = useState<Card[]>([]);
  const [creditCards, setCreditCards] = useState<Card[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadCards = async () => {
      try {
        const [debit, credit] = await Promise.all([
          accountsApi.getDebitCards(),
          accountsApi.getCreditCards(),
        ]);
        setDebitCards(debit);
        setCreditCards(credit);
      } catch (error) {
        console.error('Failed to load cards:', error);
      } finally {
        setLoading(false);
      }
    };
    loadCards();
  }, []);

  const formatCardNumber = (number: string) => {
    return number.replace(/(\d{4})(?=\d)/g, '$1 ').slice(0, 19);
  };

  const maskCardNumber = (number: string) => {
    const formatted = formatCardNumber(number);
    return '**** **** **** ' + formatted.slice(-4);
  };

  const handleBlockCard = async (cardId: string) => {
    if (window.confirm(t('cards.confirmBlock'))) {
      try {
        await accountsApi.blockCard(cardId);
        // Reload cards
        const [debit, credit] = await Promise.all([
          accountsApi.getDebitCards(),
          accountsApi.getCreditCards(),
        ]);
        setDebitCards(debit);
        setCreditCards(credit);
      } catch (error) {
        console.error('Failed to block card:', error);
      }
    }
  };

  const handleUnblockCard = async (cardId: string) => {
    try {
      await accountsApi.unblockCard(cardId);
      // Reload cards
      const [debit, credit] = await Promise.all([
        accountsApi.getDebitCards(),
        accountsApi.getCreditCards(),
      ]);
      setDebitCards(debit);
      setCreditCards(credit);
    } catch (error) {
      console.error('Failed to unblock card:', error);
    }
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
        <h1>{t('cards.title')}</h1>
        <Button variant="outline" onClick={() => navigate('/accounts')}>
          {t('cards.viewAccounts')}
        </Button>
      </div>

      {/* Debit Cards */}
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>{t('cards.debitCards')}</h2>
        <div className={styles.cardsGrid}>
          {debitCards.map((card) => (
            <div key={card.id} className={styles.cardCard}>
              <div className={styles.cardHeader}>
                <div className={styles.cardType}>{t('cards.debit')}</div>
                <span className={`${styles.status} ${styles[card.status]}`}>
                  {t(`cards.status.${card.status}`)}
                </span>
              </div>
              
              <div className={styles.cardNumber}>{maskCardNumber(card.cardNumber)}</div>
              
              <div className={styles.cardDetails}>
                <div className={styles.cardHolder}>{card.holderName}</div>
                <div className={styles.expiryDate}>{t('cards.expires')}: {card.expiryDate}</div>
              </div>
              
              <div className={styles.cardActions}>
                {card.status === 'active' ? (
                  <Button
                    variant="danger"
                    size="small"
                    onClick={() => handleBlockCard(card.id)}
                  >
                    {t('cards.block')}
                  </Button>
                ) : (
                  <Button
                    variant="primary"
                    size="small"
                    onClick={() => handleUnblockCard(card.id)}
                  >
                    {t('cards.unblock')}
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
        {debitCards.length === 0 && (
          <div className={styles.empty}>{t('cards.noDebitCards')}</div>
        )}
      </section>

      {/* Credit Cards */}
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>{t('cards.creditCards')}</h2>
        <div className={styles.cardsGrid}>
          {creditCards.map((card) => (
            <div key={card.id} className={`${styles.cardCard} ${styles.creditCard}`}>
              <div className={styles.cardHeader}>
                <div className={styles.cardType}>{t('cards.credit')}</div>
                <span className={`${styles.status} ${styles[card.status]}`}>
                  {t(`cards.status.${card.status}`)}
                </span>
              </div>
              
              <div className={styles.cardNumber}>{maskCardNumber(card.cardNumber)}</div>
              
              <div className={styles.cardDetails}>
                <div className={styles.cardHolder}>{card.holderName}</div>
                <div className={styles.expiryDate}>{t('cards.expires')}: {card.expiryDate}</div>
              </div>

              {card.isCredit && (
                <div className={styles.creditInfo}>
                  <div className={styles.creditRow}>
                    <span>{t('cards.creditLimit')}:</span>
                    <strong>{new Intl.NumberFormat('he-IL', { style: 'currency', currency: 'ILS' }).format(card.creditLimit || 0)}</strong>
                  </div>
                  <div className={styles.creditRow}>
                    <span>{t('cards.usedCredit')}:</span>
                    <strong>{new Intl.NumberFormat('he-IL', { style: 'currency', currency: 'ILS' }).format(card.usedCredit || 0)}</strong>
                  </div>
                  <div className={styles.creditRow}>
                    <span>{t('cards.availableCredit')}:</span>
                    <strong style={{ color: '#10B981' }}>
                      {new Intl.NumberFormat('he-IL', { style: 'currency', currency: 'ILS' }).format(card.availableCredit || 0)}
                    </strong>
                  </div>
                  {card.interestRate && (
                    <div className={styles.creditRow}>
                      <span>{t('cards.interestRate')}:</span>
                      <strong>{card.interestRate}%</strong>
                    </div>
                  )}
                  {card.nextPaymentDate && (
                    <div className={styles.creditRow}>
                      <span>{t('cards.nextPayment')}:</span>
                      <strong>{new Date(card.nextPaymentDate).toLocaleDateString()}</strong>
                    </div>
                  )}
                </div>
              )}
              
              <div className={styles.cardActions}>
                {card.status === 'active' ? (
                  <Button
                    variant="danger"
                    size="small"
                    onClick={() => handleBlockCard(card.id)}
                  >
                    {t('cards.block')}
                  </Button>
                ) : (
                  <Button
                    variant="primary"
                    size="small"
                    onClick={() => handleUnblockCard(card.id)}
                  >
                    {t('cards.unblock')}
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
        {creditCards.length === 0 && (
          <div className={styles.empty}>{t('cards.noCreditCards')}</div>
        )}
      </section>
    </div>
  );
};

export default Cards;
