import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ListPageTemplate } from '../../../../shared/components/ListPageTemplate';
import type { ColumnDef } from '../../../../shared/types/listPage';
import type { FilterField } from '../../../../shared/types/listPage';
import { PERMISSIONS } from '../../../../constants/permissions';
import { useAuth } from '../../../../contexts/AuthContext';
import { getInternationalTransfers } from '../../api/internationalTransfersApi';
import type { InternationalTransfer } from '../../../../types/entities';
import Button from '../../../../components/common/Button/Button';
import styles from './InternationalTransfersListPage.module.css';

export default function InternationalTransfersListPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { hasPermission } = useAuth();

  const columns: ColumnDef<InternationalTransfer>[] = [
    { id: 'transferId', header: t('transfers.colTransferId'), accessorKey: 'transferId', sortable: true },
    { id: 'providerKey', header: t('transfers.colProvider'), accessorKey: 'providerKey', sortable: true },
    { id: 'country', header: t('transfers.colCountry'), accessorKey: 'country', sortable: true },
    { id: 'currency', header: t('transfers.colCurrency'), accessorKey: 'currency', sortable: true },
    { id: 'amount', header: t('transfers.colAmount'), accessorKey: 'amount', sortable: true, numeric: true, render: (r) => formatMoney(r.amount, r.currency) },
    { id: 'feesTotal', header: t('transfers.colFeesTotal'), accessorKey: 'fees', sortable: false, numeric: true, render: (r) => formatNumber(r.fees.total) },
    { id: 'status', header: t('transfers.colStatus'), accessorKey: 'status', sortable: true },
    { id: 'createdAt', header: t('transfers.colCreatedAt'), accessorKey: 'createdAt', sortable: true, render: (r) => formatDate(r.createdAt) },
  ];

  const filtersSchema: FilterField[] = [
    { name: 'providerKey', label: t('transfers.filterProvider'), type: 'select', options: providerOptions(t) },
    { name: 'country', label: t('transfers.filterCountry'), type: 'select', options: countryOptions(t) },
    { name: 'currency', label: t('transfers.filterCurrency'), type: 'select', options: currencyOptions() },
    { name: 'status', label: t('transfers.filterStatus'), type: 'select', options: statusOptions(t) },
    { name: 'customerId', label: t('transfers.filterCustomerId'), type: 'text' },
    { name: 'dateFrom', label: t('transfers.filterDateFrom'), type: 'date' },
    { name: 'dateTo', label: t('transfers.filterDateTo'), type: 'date' },
  ];

  const handleExport = () => {
    const csv = 'transferId,providerKey,country,currency,amount,status,createdAt\n';
    if (typeof window !== 'undefined') {
      console.log(csv);
      window.alert(t('transfers.exportStub'));
    }
  };

  return (
    <div className={styles.wrap}>
      <div className={styles.toolbar}>
        {hasPermission(PERMISSIONS.CORE_TRANSFERS_INTERNATIONAL_CREATE) && (
          <Button variant="primary" size="small" onClick={() => navigate('/core/transfers/international/new')}>
            {t('common.new')} {t('transfers.transfer')}
          </Button>
        )}
      </div>
      <ListPageTemplate<InternationalTransfer>
        title={t('transfers.title')}
        permission={PERMISSIONS.CORE_TRANSFERS_INTERNATIONAL_READ}
        filtersSchema={filtersSchema}
        columns={columns}
        queryKey={['core', 'transfers', 'international']}
        queryFn={getInternationalTransfers}
        onExport={hasPermission(PERMISSIONS.CORE_TRANSFERS_INTERNATIONAL_EXPORT) ? handleExport : undefined}
        onRowClick={(row) => navigate(`/core/transfers/international/${row.transferId}`)}
        getRowId={(row) => row.transferId}
      />
    </div>
  );
}

function providerOptions(t: (k: string) => string) {
  return [
    { label: 'SmartSwift', value: 'SMART_SWIFT' },
    { label: 'Thunes', value: 'THUNES' },
    { label: 'China Bank', value: 'CHINA_BANK' },
    { label: t('transfers.providerOther'), value: 'OTHER' },
  ];
}
function countryOptions(t: (k: string) => string) {
  return [
    { label: t('transfers.countryTH'), value: 'TH' },
    { label: t('transfers.countryIN'), value: 'IN' },
    { label: t('transfers.countryCN'), value: 'CN' },
  ];
}
function currencyOptions() {
  return [
    { label: 'THB', value: 'THB' },
    { label: 'INR', value: 'INR' },
    { label: 'CNY', value: 'CNY' },
  ];
}
function statusOptions(t: (k: string) => string) {
  return [
    { label: t('transfers.statusDraft'), value: 'DRAFT' },
    { label: t('transfers.statusPendingApproval'), value: 'PENDING_APPROVAL' },
    { label: t('transfers.statusSent'), value: 'SENT' },
    { label: t('transfers.statusDelivered'), value: 'DELIVERED' },
    { label: t('transfers.statusFailed'), value: 'FAILED' },
    { label: t('transfers.statusCanceled'), value: 'CANCELED' },
  ];
}

function formatDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat(undefined, { dateStyle: 'short' }).format(new Date(iso));
  } catch {
    return iso;
  }
}
function formatMoney(value: number, currency: string): string {
  return new Intl.NumberFormat(undefined, { style: 'currency', currency }).format(value);
}
function formatNumber(value: number): string {
  return new Intl.NumberFormat(undefined).format(value);
}
