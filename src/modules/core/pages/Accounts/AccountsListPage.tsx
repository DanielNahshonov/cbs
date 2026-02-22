import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ListPageTemplate } from '../../../../shared/components/ListPageTemplate';
import type { ColumnDef } from '../../../../shared/types/listPage';
import type { FilterField } from '../../../../shared/types/listPage';
import { PERMISSIONS } from '../../../../constants/permissions';
import { useAuth } from '../../../../contexts/AuthContext';
import { getAccounts } from '../../api/accountsApi';
import type { CoreAccount } from '../../../../types/entities';

type AccountRow = CoreAccount & { accountId?: string; customerName?: string; product?: string };

export default function AccountsListPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { hasPermission } = useAuth();

  const columns: ColumnDef<AccountRow>[] = [
    { id: 'accountId', header: t('accounts.colAccountId'), accessorKey: 'id', sortable: true },
    { id: 'customerName', header: t('accounts.colCustomerName'), accessorKey: 'customerName', sortable: true },
    { id: 'currency', header: t('accounts.colCurrency'), accessorKey: 'currency', sortable: true },
    { id: 'balance', header: t('accounts.colBalance'), accessorKey: 'balance', sortable: true, numeric: true, render: (r) => formatMoney(r.balance, r.currency) },
    { id: 'status', header: t('accounts.colStatus'), accessorKey: 'status', sortable: true },
    { id: 'product', header: t('accounts.colProduct'), accessorKey: 'product', sortable: true },
    { id: 'updatedAt', header: t('accounts.colUpdatedAt'), accessorKey: 'updatedAt', sortable: true, render: (r) => formatDate(r.updatedAt ?? r.createdAt) },
  ];

  const filtersSchema: FilterField[] = [
    { name: 'search', label: t('accounts.filterSearch'), type: 'text' },
    {
      name: 'status',
      label: t('accounts.filterStatus'),
      type: 'select',
      options: [
        { label: t('accounts.statusActive'), value: 'active' },
        { label: t('accounts.statusBlocked'), value: 'blocked' },
        { label: t('accounts.statusClosed'), value: 'closed' },
      ],
    },
    {
      name: 'currency',
      label: t('accounts.filterCurrency'),
      type: 'select',
      options: [
        { label: 'ILS', value: 'ILS' },
        { label: 'USD', value: 'USD' },
        { label: 'EUR', value: 'EUR' },
      ],
    },
    {
      name: 'product',
      label: t('accounts.filterProduct'),
      type: 'select',
      options: [
        { label: t('accounts.productCurrent'), value: 'Current' },
        { label: t('accounts.productSavings'), value: 'Savings' },
        { label: t('accounts.productBusiness'), value: 'Business' },
      ],
    },
    { name: 'minBalance', label: t('accounts.filterMinBalance'), type: 'number' },
    { name: 'maxBalance', label: t('accounts.filterMaxBalance'), type: 'number' },
    { name: 'createdAtFrom', label: t('accounts.filterCreatedFrom'), type: 'date' },
    { name: 'createdAtTo', label: t('accounts.filterCreatedTo'), type: 'date' },
  ];

  const handleExport = () => {
    // Stub: in real app would call export API
    if (typeof window !== 'undefined') window.alert(t('accounts.exportStub'));
  };

  return (
    <ListPageTemplate<AccountRow>
      title={t('accounts.title')}
      permission={PERMISSIONS.CORE_ACCOUNTS_READ}
      filtersSchema={filtersSchema}
      columns={columns}
      queryKey={['core', 'accounts']}
      queryFn={getAccounts}
      onExport={hasPermission(PERMISSIONS.CORE_ACCOUNTS_EXPORT) ? handleExport : undefined}
      onRowClick={(row) => navigate(`/core/accounts/${row.id}`)}
      getRowId={(row) => row.id}
    />
  );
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
