import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ListPageTemplate } from '../../../../shared/components/ListPageTemplate';
import type { ColumnDef } from '../../../../shared/types/listPage';
import type { FilterField } from '../../../../shared/types/listPage';
import { PERMISSIONS } from '../../../../constants/permissions';
import { getCustomers } from '../../api/customersApi';
import type { Customer } from '../../../../types/entities';

type CustomerRow = Customer & { customerId?: string };

export default function CustomersListPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const columns: ColumnDef<CustomerRow>[] = [
    { id: 'customerId', header: t('customers.colCustomerId'), accessorKey: 'id', sortable: true },
    { id: 'name', header: t('customers.colName'), accessorKey: 'name', sortable: true },
    { id: 'type', header: t('customers.colType'), accessorKey: 'type', sortable: true },
    { id: 'status', header: t('customers.colStatus'), accessorKey: 'status', sortable: true },
    { id: 'riskLevel', header: t('customers.colRiskLevel'), accessorKey: 'riskLevel', sortable: true },
    {
      id: 'createdAt',
      header: t('customers.colCreatedAt'),
      accessorKey: 'createdAt',
      sortable: true,
      render: (row) => formatDate(row.createdAt),
    },
  ];

  const filtersSchema: FilterField[] = [
    { name: 'name', label: t('customers.filterName'), type: 'text' },
    {
      name: 'type',
      label: t('customers.filterType'),
      type: 'select',
      options: [
        { label: t('customers.typeIndividual'), value: 'individual' },
        { label: t('customers.typeBusiness'), value: 'business' },
      ],
    },
    {
      name: 'status',
      label: t('customers.filterStatus'),
      type: 'select',
      options: [
        { label: t('customers.statusActive'), value: 'active' },
        { label: t('customers.statusBlocked'), value: 'blocked' },
        { label: t('customers.statusClosed'), value: 'closed' },
      ],
    },
    {
      name: 'riskLevel',
      label: t('customers.filterRiskLevel'),
      type: 'select',
      options: [
        { label: t('customers.riskLow'), value: 'low' },
        { label: t('customers.riskMedium'), value: 'medium' },
        { label: t('customers.riskHigh'), value: 'high' },
      ],
    },
    { name: 'createdAt', label: t('customers.filterCreatedAt'), type: 'date' },
  ];

  return (
    <ListPageTemplate<CustomerRow>
      title={t('customers.title')}
      permission={PERMISSIONS.CORE_CUSTOMERS_READ}
      filtersSchema={filtersSchema}
      columns={columns}
      queryKey={['core', 'customers']}
      queryFn={getCustomers}
      onRowClick={(row) => navigate(`/core/customers/${row.id}`)}
      getRowId={(row) => row.id}
    />
  );
}

function formatDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat(undefined, {
      dateStyle: 'short',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}
