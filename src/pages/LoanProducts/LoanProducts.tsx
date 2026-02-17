import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import MainLayout from '../../components/layout/MainLayout/MainLayout';
import Modal from '../../components/common/Modal/Modal';
import Input from '../../components/common/Input/Input';
import Button from '../../components/common/Button/Button';
import styles from './LoanProducts.module.css';

interface LoanProduct {
  id: string;
  name: string;
  nameHe: string;
  minAmount: number;
  maxAmount: number;
  minTerm: number; // months
  maxTerm: number; // months
  interestRate: number;
  description: string;
  descriptionHe: string;
  isActive: boolean;
}

const LoanProducts: React.FC = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [products, setProducts] = useState<LoanProduct[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<LoanProduct | null>(null);
  const [formData, setFormData] = useState<Partial<LoanProduct>>({});

  useEffect(() => {
    // Mock data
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
        description: 'Personal loan for various needs',
        descriptionHe: 'הלוואה אישית לצרכים שונים',
        isActive: true,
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
        description: 'Mortgage loan for property purchase',
        descriptionHe: 'הלוואת משכנתא לרכישת נכס',
        isActive: true,
      },
      {
        id: '3',
        name: 'Business Loan',
        nameHe: 'הלוואה עסקית',
        minAmount: 100000,
        maxAmount: 10000000,
        minTerm: 24,
        maxTerm: 120,
        interestRate: 6.8,
        description: 'Loan for business development',
        descriptionHe: 'הלוואה לפיתוח עסקי',
        isActive: true,
      },
    ];
    
    setProducts(mockProducts);
  }, []);

  const handleAddNew = () => {
    setEditingProduct(null);
    setFormData({});
    setIsModalOpen(true);
  };

  const handleEdit = (product: LoanProduct) => {
    setEditingProduct(product);
    setFormData(product);
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    if (window.confirm(t('loanProducts.confirmDelete'))) {
      setProducts((prev) => prev.filter((p) => p.id !== id));
    }
  };

  const handleSave = () => {
    if (editingProduct) {
      // Update existing
      setProducts((prev) =>
        prev.map((p) => (p.id === editingProduct.id ? { ...formData, id: editingProduct.id } as LoanProduct : p))
      );
    } else {
      // Add new
      const newProduct: LoanProduct = {
        id: Date.now().toString(),
        name: formData.name || '',
        nameHe: formData.nameHe || '',
        minAmount: formData.minAmount || 0,
        maxAmount: formData.maxAmount || 0,
        minTerm: formData.minTerm || 0,
        maxTerm: formData.maxTerm || 0,
        interestRate: formData.interestRate || 0,
        description: formData.description || '',
        descriptionHe: formData.descriptionHe || '',
        isActive: formData.isActive !== undefined ? formData.isActive : true,
      };
      setProducts((prev) => [...prev, newProduct]);
    }
    setIsModalOpen(false);
    setFormData({});
    setEditingProduct(null);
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
          <h1>{t('loanProducts.title')}</h1>
          <Button variant="primary" onClick={handleAddNew}>
            {t('loanProducts.addNew')}
          </Button>
        </div>

        <div className={styles.productsGrid}>
          {products.map((product) => (
            <div key={product.id} className={styles.productCard}>
              <div className={styles.productHeader}>
                <h3>{i18n.language === 'he' ? product.nameHe : product.name}</h3>
                <span className={`${styles.status} ${product.isActive ? styles.active : styles.inactive}`}>
                  {product.isActive ? t('loanProducts.active') : t('loanProducts.inactive')}
                </span>
              </div>
              
              <div className={styles.productInfo}>
                <div className={styles.infoRow}>
                  <span>{t('loanProducts.amountRange')}:</span>
                  <strong>
                    {formatAmount(product.minAmount)} - {formatAmount(product.maxAmount)}
                  </strong>
                </div>
                <div className={styles.infoRow}>
                  <span>{t('loanProducts.termRange')}:</span>
                  <strong>
                    {product.minTerm} - {product.maxTerm} {t('loanProducts.months')}
                  </strong>
                </div>
                <div className={styles.infoRow}>
                  <span>{t('loanProducts.interestRate')}:</span>
                  <strong className={styles.interestRate}>{product.interestRate}%</strong>
                </div>
                <div className={styles.description}>
                  {i18n.language === 'he' ? product.descriptionHe : product.description}
                </div>
              </div>

              <div className={styles.productActions}>
                <Button
                  variant="outline"
                  size="small"
                  onClick={() => navigate(`/loans/assign?productId=${product.id}`)}
                >
                  {t('loanProducts.assignToClient')}
                </Button>
                <Button
                  variant="outline"
                  size="small"
                  onClick={() => handleEdit(product)}
                >
                  {t('common.edit')}
                </Button>
                <Button
                  variant="danger"
                  size="small"
                  onClick={() => handleDelete(product.id)}
                >
                  {t('common.delete')}
                </Button>
              </div>
            </div>
          ))}
        </div>

        {products.length === 0 && (
          <div className={styles.empty}>
            <p>{t('loanProducts.noProducts')}</p>
          </div>
        )}

        {/* Add/Edit Modal */}
        <Modal
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setFormData({});
            setEditingProduct(null);
          }}
          title={editingProduct ? t('loanProducts.editProduct') : t('loanProducts.addProduct')}
          size="medium"
        >
          <div className={styles.form}>
            <Input
              label={t('loanProducts.nameEn')}
              value={formData.name || ''}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Personal Loan"
            />
            <Input
              label={t('loanProducts.nameHe')}
              value={formData.nameHe || ''}
              onChange={(e) => setFormData({ ...formData, nameHe: e.target.value })}
              placeholder="הלוואה אישית"
            />
            <div className={styles.formRow}>
              <Input
                label={t('loanProducts.minAmount')}
                type="number"
                value={formData.minAmount?.toString() || ''}
                onChange={(e) => setFormData({ ...formData, minAmount: Number(e.target.value) })}
              />
              <Input
                label={t('loanProducts.maxAmount')}
                type="number"
                value={formData.maxAmount?.toString() || ''}
                onChange={(e) => setFormData({ ...formData, maxAmount: Number(e.target.value) })}
              />
            </div>
            <div className={styles.formRow}>
              <Input
                label={t('loanProducts.minTerm')}
                type="number"
                value={formData.minTerm?.toString() || ''}
                onChange={(e) => setFormData({ ...formData, minTerm: Number(e.target.value) })}
              />
              <Input
                label={t('loanProducts.maxTerm')}
                type="number"
                value={formData.maxTerm?.toString() || ''}
                onChange={(e) => setFormData({ ...formData, maxTerm: Number(e.target.value) })}
              />
            </div>
            <Input
              label={t('loanProducts.interestRate')}
              type="number"
              step="0.1"
              value={formData.interestRate?.toString() || ''}
              onChange={(e) => setFormData({ ...formData, interestRate: Number(e.target.value) })}
            />
            <Input
              label={t('loanProducts.descriptionEn')}
              value={formData.description || ''}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
            <Input
              label={t('loanProducts.descriptionHe')}
              value={formData.descriptionHe || ''}
              onChange={(e) => setFormData({ ...formData, descriptionHe: e.target.value })}
            />
            <div className={styles.checkboxRow}>
              <label>
                <input
                  type="checkbox"
                  checked={formData.isActive !== undefined ? formData.isActive : true}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                />
                {t('loanProducts.isActive')}
              </label>
            </div>
            <div className={styles.modalActions}>
              <Button variant="primary" onClick={handleSave}>
                {t('common.save')}
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setIsModalOpen(false);
                  setFormData({});
                  setEditingProduct(null);
                }}
              >
                {t('common.cancel')}
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    </MainLayout>
  );
};

export default LoanProducts;
