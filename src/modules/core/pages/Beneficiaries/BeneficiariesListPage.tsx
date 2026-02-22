import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ListPageTemplate } from '../../../../shared/components/ListPageTemplate';
import type { ColumnDef } from '../../../../shared/types/listPage';
import type { FilterField } from '../../../../shared/types/listPage';
import { PERMISSIONS } from '../../../../constants/permissions';
import { useAuth } from '../../../../contexts/AuthContext';
import { getBeneficiaries } from '../../api/beneficiariesApi';
import type { Beneficiary } from '../../../../types/entities';
import Button from '../../../../components/common/Button/Button';
import styles from './BeneficiariesListPage.module.css';

export default function BeneficiariesListPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { hasPermission } = useAuth();

  const columns: ColumnDef<Beneficiary>[] = [
    { id: 'beneficiaryId', header: t('beneficiaries.colId'), accessorKey: 'beneficiaryId', sortable: true },
    { id: 'name', header: t('beneficiaries.colName'), accessorKey: 'name', sortable: true },
    { id: 'country', header: t('beneficiaries.colCountry'), accessorKey: 'country', sortable: true },
    { id: 'currency', header: t('beneficiaries.colCurrency'), accessorKey: 'currency', sortable: true },
    { id: 'bankName', header: t('beneficiaries.colBankName'), accessorKey: 'bankName' },
    { id: 'updatedAt', header: t('beneficiaries.colUpdatedAt'), accessorKey: 'updatedAt', sortable: true, render: (r) => formatDate(r.updatedAt) },
  ];

  const filtersSchema: FilterField[] = [
    { name: 'customerId', label: t('beneficiaries.filterCustomerId'), type: 'text' },
    { name: 'country', label: t('beneficiaries.filterCountry'), type: 'select', options: [{ label: 'TH', value: 'TH' }, { label: 'IN', value: 'IN' }, { label: 'CN', value: 'CN' }] },
    { name: 'currency', label: t('beneficiaries.filterCurrency'), type: 'select', options: [{ label: 'THB', value: 'THB' }, { label: 'INR', value: 'INR' }, { label: 'CNY', value: 'CNY' }] },
    { name: 'search', label: t('beneficiaries.filterSearch'), type: 'text' },
  ];

  const handleExport = () => {
    if (typeof window !== 'undefined') window.alert(t('beneficiaries.exportStub'));
  };

  return (
    <div className={styles.wrap}>
      <div className={styles.toolbar}>
        {hasPermission(PERMISSIONS.CORE_BENEFICIARIES_CREATE) && (
          <Button variant="primary" size="small" onClick={() => navigate('/core/beneficiaries/new')}>
            {t('common.new')} {t('beneficiaries.beneficiary')}
          </Button>
        )}
      </div>
      <ListPageTemplate<Beneficiary>
        title={t('beneficiaries.title')}
        permission={PERMISSIONS.CORE_BENEFICIARIES_READ}
        filtersSchema={filtersSchema}
        columns={columns}
        queryKey={['core', 'beneficiaries']}
        queryFn={getBeneficiaries}
        onExport={hasPermission(PERMISSIONS.CORE_BENEFICIARIES_EXPORT) ? handleExport : undefined}
        onRowClick={(row) => navigate(`/core/beneficiaries/${row.beneficiaryId}`)}
        getRowId={(row) => row.beneficiaryId}
      />
    </div>
  );
}

function formatDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat(undefined, { dateStyle: 'short' }).format(new Date(iso));
  } catch {
    return iso;
  }
}
