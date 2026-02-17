import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import MainLayout from '../../components/layout/MainLayout/MainLayout';
import Modal from '../../components/common/Modal/Modal';
import Input from '../../components/common/Input/Input';
import Button from '../../components/common/Button/Button';
import styles from './FeeTypes.module.css';

interface FeeType {
  id: string;
  name: string;
  nameHe: string;
  type: 'transfer' | 'international_transfer' | 'withdrawal' | 'card_service' | 'loan' | 'other';
  amount?: number; // Fixed amount
  percentage?: number; // Percentage of transaction
  minAmount?: number;
  maxAmount?: number;
  description: string;
  descriptionHe: string;
  isActive: boolean;
}

const FeeTypes: React.FC = () => {
  const { t, i18n } = useTranslation();
  const [feeTypes, setFeeTypes] = useState<FeeType[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingFeeType, setEditingFeeType] = useState<FeeType | null>(null);
  const [formData, setFormData] = useState<Partial<FeeType>>({});
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [selectedFeeType, setSelectedFeeType] = useState<FeeType | null>(null);
  const [clientSearch, setClientSearch] = useState('');
  const [selectedClientId, setSelectedClientId] = useState<string>('');
  
  // Mock clients for assignment
  const mockClients = [
    { id: '1', firstName: 'יואב', lastName: 'כהן', email: 'yoav.cohen@example.com' },
    { id: '2', firstName: 'שרה', lastName: 'לוי', email: 'sara.levi@example.com' },
    { id: '3', firstName: 'דוד', lastName: 'ישראל', email: 'david.israel@example.com' },
  ];
  
  const filteredClientsForAssign = mockClients.filter(
    (client) =>
      client.firstName.toLowerCase().includes(clientSearch.toLowerCase()) ||
      client.lastName.toLowerCase().includes(clientSearch.toLowerCase()) ||
      client.email.toLowerCase().includes(clientSearch.toLowerCase())
  );

  useEffect(() => {
    // Mock data
    const mockFeeTypes: FeeType[] = [
      {
        id: '1',
        name: 'Transfer Fee',
        nameHe: 'עמלת העברה',
        type: 'transfer',
        amount: 10,
        description: 'Fixed fee for internal transfers',
        descriptionHe: 'עמלה קבועה להעברות פנימיות',
        isActive: true,
      },
      {
        id: '2',
        name: 'International Transfer Fee',
        nameHe: 'עמלת העברה בינלאומית',
        type: 'international_transfer',
        percentage: 0.5,
        minAmount: 50,
        maxAmount: 500,
        description: 'Percentage-based fee for international transfers',
        descriptionHe: 'עמלה מבוססת אחוזים להעברות בינלאומיות',
        isActive: true,
      },
      {
        id: '3',
        name: 'Card Service Fee',
        nameHe: 'עמלת שירות כרטיס',
        type: 'card_service',
        amount: 50,
        description: 'Monthly card service fee',
        descriptionHe: 'עמלת שירות חודשית לכרטיס',
        isActive: true,
      },
      {
        id: '4',
        name: 'Withdrawal Fee',
        nameHe: 'עמלת משיכה',
        type: 'withdrawal',
        amount: 15,
        description: 'Fee for ATM withdrawals',
        descriptionHe: 'עמלה על משיכות מכספומט',
        isActive: true,
      },
    ];
    
    setFeeTypes(mockFeeTypes);
  }, []);

  const handleAddNew = () => {
    setEditingFeeType(null);
    setFormData({});
    setIsModalOpen(true);
  };

  const handleEdit = (feeType: FeeType) => {
    setEditingFeeType(feeType);
    setFormData(feeType);
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    if (window.confirm(t('feeTypes.confirmDelete'))) {
      setFeeTypes((prev) => prev.filter((f) => f.id !== id));
    }
  };

  const handleSave = () => {
    if (editingFeeType) {
      // Update existing
      setFeeTypes((prev) =>
        prev.map((f) => (f.id === editingFeeType.id ? { ...formData, id: editingFeeType.id } as FeeType : f))
      );
    } else {
      // Add new
      const newFeeType: FeeType = {
        id: Date.now().toString(),
        name: formData.name || '',
        nameHe: formData.nameHe || '',
        type: formData.type || 'other',
        amount: formData.amount,
        percentage: formData.percentage,
        minAmount: formData.minAmount,
        maxAmount: formData.maxAmount,
        description: formData.description || '',
        descriptionHe: formData.descriptionHe || '',
        isActive: formData.isActive !== undefined ? formData.isActive : true,
      };
      setFeeTypes((prev) => [...prev, newFeeType]);
    }
    setIsModalOpen(false);
    setFormData({});
    setEditingFeeType(null);
  };

  const handleAssignToClient = (feeType: FeeType) => {
    setSelectedFeeType(feeType);
    setIsAssignModalOpen(true);
  };

  const getTypeLabel = (type: string) => {
    return t(`fees.type.${type}`);
  };

  const formatFeeDisplay = (feeType: FeeType) => {
    if (feeType.amount) {
      return new Intl.NumberFormat('he-IL', {
        style: 'currency',
        currency: 'ILS',
      }).format(feeType.amount);
    }
    if (feeType.percentage) {
      return `${feeType.percentage}%`;
    }
    return '-';
  };

  return (
    <MainLayout>
      <div className={styles.container}>
        <div className={styles.header}>
          <h1>{t('feeTypes.title')}</h1>
          <Button variant="primary" onClick={handleAddNew}>
            {t('feeTypes.addNew')}
          </Button>
        </div>

        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>{t('feeTypes.name')}</th>
                <th>{t('feeTypes.type')}</th>
                <th>{t('feeTypes.amount')}</th>
                <th>{t('feeTypes.description')}</th>
                <th>{t('feeTypes.statusLabel')}</th>
                <th>{t('feeTypes.actions')}</th>
              </tr>
            </thead>
            <tbody>
              {feeTypes.map((feeType) => (
                <tr key={feeType.id}>
                  <td>{i18n.language === 'he' ? feeType.nameHe : feeType.name}</td>
                  <td>{getTypeLabel(feeType.type)}</td>
                  <td className={styles.amount}>{formatFeeDisplay(feeType)}</td>
                  <td>{i18n.language === 'he' ? feeType.descriptionHe : feeType.description}</td>
                  <td>
                    <span className={`${styles.status} ${feeType.isActive ? styles.active : styles.inactive}`}>
                      {feeType.isActive ? t('feeTypes.active') : t('feeTypes.inactive')}
                    </span>
                  </td>
                  <td>
                    <div className={styles.actions}>
                      <Button
                        variant="outline"
                        size="small"
                        onClick={() => handleAssignToClient(feeType)}
                      >
                        {t('feeTypes.assignToClient')}
                      </Button>
                      <Button
                        variant="outline"
                        size="small"
                        onClick={() => handleEdit(feeType)}
                      >
                        {t('common.edit')}
                      </Button>
                      <Button
                        variant="danger"
                        size="small"
                        onClick={() => handleDelete(feeType.id)}
                      >
                        {t('common.delete')}
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {feeTypes.length === 0 && (
          <div className={styles.empty}>
            <p>{t('feeTypes.noFeeTypes')}</p>
          </div>
        )}

        {/* Add/Edit Modal */}
        <Modal
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setFormData({});
            setEditingFeeType(null);
          }}
          title={editingFeeType ? t('feeTypes.editFeeType') : t('feeTypes.addFeeType')}
          size="medium"
        >
          <div className={styles.form}>
            <Input
              label={t('feeTypes.nameEn')}
              value={formData.name || ''}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
            <Input
              label={t('feeTypes.nameHe')}
              value={formData.nameHe || ''}
              onChange={(e) => setFormData({ ...formData, nameHe: e.target.value })}
            />
            <div className={styles.formRow}>
              <label>
                {t('feeTypes.type')}
                <select
                  className={styles.select}
                  value={formData.type || 'other'}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
                >
                  <option value="transfer">{t('fees.type.transfer')}</option>
                  <option value="international_transfer">{t('fees.type.internationalTransfer')}</option>
                  <option value="withdrawal">{t('fees.type.withdrawal')}</option>
                  <option value="card_service">{t('fees.type.cardService')}</option>
                  <option value="loan">{t('fees.type.loan')}</option>
                  <option value="other">{t('fees.type.other')}</option>
                </select>
              </label>
            </div>
            <div className={styles.formRow}>
              <Input
                label={t('feeTypes.fixedAmount')}
                type="number"
                value={formData.amount?.toString() || ''}
                onChange={(e) => setFormData({ ...formData, amount: Number(e.target.value) || undefined })}
                placeholder="10"
              />
              <Input
                label={t('feeTypes.percentage')}
                type="number"
                step="0.1"
                value={formData.percentage?.toString() || ''}
                onChange={(e) => setFormData({ ...formData, percentage: Number(e.target.value) || undefined })}
                placeholder="0.5"
              />
            </div>
            <div className={styles.formRow}>
              <Input
                label={t('feeTypes.minAmount')}
                type="number"
                value={formData.minAmount?.toString() || ''}
                onChange={(e) => setFormData({ ...formData, minAmount: Number(e.target.value) || undefined })}
              />
              <Input
                label={t('feeTypes.maxAmount')}
                type="number"
                value={formData.maxAmount?.toString() || ''}
                onChange={(e) => setFormData({ ...formData, maxAmount: Number(e.target.value) || undefined })}
              />
            </div>
            <Input
              label={t('feeTypes.descriptionEn')}
              value={formData.description || ''}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
            <Input
              label={t('feeTypes.descriptionHe')}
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
                {t('feeTypes.isActive')}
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
                  setEditingFeeType(null);
                }}
              >
                {t('common.cancel')}
              </Button>
            </div>
          </div>
        </Modal>

        {/* Assign to Client Modal */}
        <Modal
          isOpen={isAssignModalOpen}
          onClose={() => {
            setIsAssignModalOpen(false);
            setSelectedFeeType(null);
            setClientSearch('');
            setSelectedClientId('');
          }}
          title={t('feeTypes.assignToClient')}
          size="medium"
        >
          <div className={styles.assignForm}>
            {selectedFeeType && (
              <div className={styles.selectedFeeInfo}>
                <p>
                  <strong>{t('feeTypes.feeType')}:</strong>{' '}
                  {i18n.language === 'he' ? selectedFeeType.nameHe : selectedFeeType.name}
                </p>
              </div>
            )}
            <Input
              placeholder={t('feeTypes.searchClient')}
              value={clientSearch}
              onChange={(e) => setClientSearch(e.target.value)}
            />
            <div className={styles.clientsList}>
              {filteredClientsForAssign.map((client) => (
                <div
                  key={client.id}
                  className={`${styles.clientItem} ${
                    selectedClientId === client.id ? styles.selected : ''
                  }`}
                  onClick={() => setSelectedClientId(client.id)}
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
            <div className={styles.modalActions}>
              <Button
                variant="primary"
                onClick={() => {
                  if (selectedClientId && selectedFeeType) {
                    alert(t('feeTypes.assignedSuccess'));
                    setIsAssignModalOpen(false);
                    setSelectedFeeType(null);
                    setClientSearch('');
                    setSelectedClientId('');
                  } else {
                    alert(t('feeTypes.selectClientFirst'));
                  }
                }}
              >
                {t('feeTypes.assign')}
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setIsAssignModalOpen(false);
                  setSelectedFeeType(null);
                  setClientSearch('');
                  setSelectedClientId('');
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

export default FeeTypes;
