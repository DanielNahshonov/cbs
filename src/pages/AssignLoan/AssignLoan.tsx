import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useSearchParams } from 'react-router-dom';
import MainLayout from '../../components/layout/MainLayout/MainLayout';
import Input from '../../components/common/Input/Input';
import Button from '../../components/common/Button/Button';
import styles from './AssignLoan.module.css';

interface LoanProduct {
  id: string;
  name: string;
  nameHe: string;
  minAmount: number;
  maxAmount: number;
  minTerm: number;
  maxTerm: number;
  interestRate: number;
}

interface Client {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
}

const AssignLoan: React.FC = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const productId = searchParams.get('productId');

  const [loanProducts, setLoanProducts] = useState<LoanProduct[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<LoanProduct | null>(null);
  const [selectedClient, setSelectedClient] = useState<string>('');
  const [searchClient, setSearchClient] = useState('');
  const [formData, setFormData] = useState({
    amount: '',
    term: '',
  });

  useEffect(() => {
    // Mock loan products
    const mockProducts: LoanProduct[] = [
      {
        id: '1',
        name: 'Personal Loan',
        nameHe: 'הלוואה אישית',
        minAmount: 10000,
        maxAmount: 500000,
        minTerm: 12,
        maxTerm: 60,
        interestRate: 8.5,
      },
      {
        id: '2',
        name: 'Mortgage Loan',
        nameHe: 'הלוואת משכנתא',
        minAmount: 500000,
        maxAmount: 5000000,
        minTerm: 120,
        maxTerm: 360,
        interestRate: 4.2,
      },
    ];

    // Mock clients
    const mockClients: Client[] = [
      { id: '1', firstName: 'יואב', lastName: 'כהן', email: 'yoav.cohen@example.com' },
      { id: '2', firstName: 'שרה', lastName: 'לוי', email: 'sara.levi@example.com' },
      { id: '3', firstName: 'דוד', lastName: 'ישראל', email: 'david.israel@example.com' },
    ];

    setLoanProducts(mockProducts);
    setClients(mockClients);

    if (productId) {
      const product = mockProducts.find((p) => p.id === productId);
      if (product) {
        setSelectedProduct(product);
        setFormData({
          amount: product.minAmount.toString(),
          term: product.minTerm.toString(),
        });
      }
    }
  }, [productId]);

  const filteredClients = clients.filter(
    (client) =>
      client.firstName.toLowerCase().includes(searchClient.toLowerCase()) ||
      client.lastName.toLowerCase().includes(searchClient.toLowerCase()) ||
      client.email.toLowerCase().includes(searchClient.toLowerCase())
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct || !selectedClient) {
      alert(t('assignLoan.fillAllFields'));
      return;
    }

    const amount = Number(formData.amount);
    const term = Number(formData.term);

    if (
      amount < selectedProduct.minAmount ||
      amount > selectedProduct.maxAmount
    ) {
      alert(
        t('assignLoan.amountRange', {
          min: selectedProduct.minAmount,
          max: selectedProduct.maxAmount,
        })
      );
      return;
    }

    if (term < selectedProduct.minTerm || term > selectedProduct.maxTerm) {
      alert(
        t('assignLoan.termRange', {
          min: selectedProduct.minTerm,
          max: selectedProduct.maxTerm,
        })
      );
      return;
    }

    // Here would be API call to assign loan
    alert(t('assignLoan.success'));
    navigate('/loans');
  };

  const formatAmount = (amount: number) => {
    return new Intl.NumberFormat('he-IL', {
      style: 'currency',
      currency: 'ILS',
    }).format(amount);
  };

  return (
    <MainLayout>
      <div className={styles.container}>
        <div className={styles.header}>
          <Button variant="outline" onClick={() => navigate('/loan-products')}>
            {t('common.back')}
          </Button>
          <h1>{t('assignLoan.title')}</h1>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.section}>
            <h2>{t('assignLoan.selectLoanProduct')}</h2>
            <select
              className={styles.select}
              value={selectedProduct?.id || ''}
              onChange={(e) => {
                const product = loanProducts.find((p) => p.id === e.target.value);
                setSelectedProduct(product || null);
                if (product) {
                  setFormData({
                    amount: product.minAmount.toString(),
                    term: product.minTerm.toString(),
                  });
                }
              }}
              required
            >
              <option value="">{t('assignLoan.selectProduct')}</option>
              {loanProducts.map((product) => (
                <option key={product.id} value={product.id}>
                  {i18n.language === 'he' ? product.nameHe : product.name} (
                  {product.interestRate}%)
                </option>
              ))}
            </select>

            {selectedProduct && (
              <div className={styles.productInfo}>
                <p>
                  <strong>{t('assignLoan.amountRange')}:</strong>{' '}
                  {formatAmount(selectedProduct.minAmount)} -{' '}
                  {formatAmount(selectedProduct.maxAmount)}
                </p>
                <p>
                  <strong>{t('assignLoan.termRange')}:</strong>{' '}
                  {selectedProduct.minTerm} - {selectedProduct.maxTerm}{' '}
                  {t('loanProducts.months')}
                </p>
                <p>
                  <strong>{t('assignLoan.interestRate')}:</strong>{' '}
                  {selectedProduct.interestRate}%
                </p>
              </div>
            )}
          </div>

          <div className={styles.section}>
            <h2>{t('assignLoan.selectClient')}</h2>
            <Input
              placeholder={t('assignLoan.searchClient')}
              value={searchClient}
              onChange={(e) => setSearchClient(e.target.value)}
            />
            <div className={styles.clientsList}>
              {filteredClients.map((client) => (
                <div
                  key={client.id}
                  className={`${styles.clientItem} ${
                    selectedClient === client.id ? styles.selected : ''
                  }`}
                  onClick={() => setSelectedClient(client.id)}
                >
                  <div>
                    <strong>
                      {client.firstName} {client.lastName}
                    </strong>
                    <p>{client.email}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {selectedProduct && selectedClient && (
            <div className={styles.section}>
              <h2>{t('assignLoan.loanDetails')}</h2>
              <Input
                label={t('assignLoan.amount')}
                type="number"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                required
                min={selectedProduct.minAmount}
                max={selectedProduct.maxAmount}
              />
              <Input
                label={t('assignLoan.term')}
                type="number"
                value={formData.term}
                onChange={(e) => setFormData({ ...formData, term: e.target.value })}
                required
                min={selectedProduct.minTerm}
                max={selectedProduct.maxTerm}
              />
            </div>
          )}

          <div className={styles.actions}>
            <Button type="submit" variant="primary">
              {t('assignLoan.assign')}
            </Button>
            <Button type="button" variant="outline" onClick={() => navigate('/loan-products')}>
              {t('common.cancel')}
            </Button>
          </div>
        </form>
      </div>
    </MainLayout>
  );
};

export default AssignLoan;
