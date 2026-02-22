import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { EntityHeader } from '../../../../shared/components/EntityHeader';
import { PermissionGuard } from '../../../../shared/components/PermissionGuard';
import Button from '../../../../components/common/Button/Button';
import { DataTable } from '../../../../shared/components/DataTable';
import { EmptyState } from '../../../../shared/components/EmptyState';
import { PERMISSIONS } from '../../../../constants/permissions';
import {
  getCustomerById,
  getCustomerAccounts,
  getCustomerCards,
  getCustomerPayments,
  getCustomerCases,
} from '../../api/customersApi';
import type { ColumnDef } from '../../../../shared/types/listPage';
import type { CoreAccount, Payment, CrmCase } from '../../../../types/entities';
import type { CardDetail } from '../../../../types/entities';
import { useAuth } from '../../../../contexts/AuthContext';
import styles from './CustomerDetailsPage.module.css';

type CustomerWithId = { id: string; customerId?: string; name: string; type: string; status: string; riskLevel: string };

export default function CustomerDetailsPage() {
  const { customerId } = useParams<{ customerId: string }>();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { hasPermission } = useAuth();

  const { data: customer, isLoading: loadingCustomer, isError: errorCustomer } = useQuery({
    queryKey: ['core', 'customer', customerId],
    queryFn: () => getCustomerById(customerId!),
    enabled: !!customerId,
  });

  if (!customerId) {
    navigate('/core/customers', { replace: true });
    return null;
  }

  const content = (
    <div className={styles.page}>
      {loadingCustomer && (
        <div className={styles.skeleton} aria-hidden>
          <div className={styles.skeletonTitle} />
          <div className={styles.skeletonLine} />
          <div className={styles.skeletonLine} />
        </div>
      )}

      {errorCustomer && (
        <div className={styles.error} role="alert">
          {t('customers.errorLoad')}
        </div>
      )}

      {customer && (
        <>
          <EntityHeader
            title={customer.name}
            subtitle={`${t('customers.subtitleId')}: ${(customer as CustomerWithId).customerId ?? customer.id}`}
            status={customer.status}
            badges={[
              { label: customer.type },
              { label: `${t('customers.riskLabel')}: ${customer.riskLevel}` },
            ]}
            actions={
              hasPermission(PERMISSIONS.CORE_CUSTOMERS_RISK_NOTES_WRITE) ? (
                <Button variant="primary" size="small">
                  {t('customers.addRiskNote')}
                </Button>
              ) : undefined
            }
          />

          <TabsSection customerId={customerId} />
        </>
      )}

      {!loadingCustomer && !customer && !errorCustomer && (
        <div className={styles.error}>{t('clientDetail.notFound')}</div>
      )}
    </div>
  );

  return (
    <PermissionGuard permission={PERMISSIONS.CORE_CUSTOMERS_READ}>
      {content}
    </PermissionGuard>
  );
}

function TabsSection({ customerId }: { customerId: string }) {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<'overview' | 'accounts' | 'cards' | 'payments' | 'cases'>('overview');

  const tabKeys = ['Overview', 'Accounts', 'Cards', 'Payments', 'Cases'] as const;
  const tabIds = ['overview', 'accounts', 'cards', 'payments', 'cases'] as const;

  return (
    <div className={styles.tabs}>
      <div className={styles.tabList} role="tablist">
        {tabIds.map((tab, i) => (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={activeTab === tab}
            className={activeTab === tab ? styles.tabActive : styles.tab}
            onClick={() => setActiveTab(tab)}
          >
            {t(`customers.tab${tabKeys[i]}`)}
          </button>
        ))}
      </div>
      <div className={styles.tabPanel}>
        {activeTab === 'overview' && <OverviewTab customerId={customerId} />}
        {activeTab === 'accounts' && <AccountsTab customerId={customerId} />}
        {activeTab === 'cards' && <CardsTab customerId={customerId} />}
        {activeTab === 'payments' && <PaymentsTab customerId={customerId} />}
        {activeTab === 'cases' && <CasesTab customerId={customerId} />}
      </div>
    </div>
  );
}

function OverviewTab({ customerId }: { customerId: string }) {
  const { t } = useTranslation();
  const { data: customer, isLoading } = useQuery({
    queryKey: ['core', 'customer', customerId],
    queryFn: () => getCustomerById(customerId),
    enabled: !!customerId,
  });

  if (isLoading || !customer) {
    return <div className={styles.tabSkeleton} />;
  }

  return (
    <div className={styles.overview}>
      <section className={styles.profileSection}>
        <h3 className={styles.sectionTitle}>{t('customers.profileInfo')}</h3>
        <dl className={styles.dl}>
          <dt>{t('customers.colName')}</dt>
          <dd>{customer.name}</dd>
          <dt>{t('customers.colType')}</dt>
          <dd>{customer.type}</dd>
          <dt>{t('customers.colStatus')}</dt>
          <dd>{customer.status}</dd>
          <dt>{t('customers.colRiskLevel')}</dt>
          <dd>{customer.riskLevel}</dd>
          {customer.nationalId && (
            <>
              <dt>{t('customers.nationalId')}</dt>
              <dd>{customer.nationalId}</dd>
            </>
          )}
          {customer.residency && (
            <>
              <dt>{t('customers.residency')}</dt>
              <dd>{customer.residency}</dd>
            </>
          )}
        </dl>
      </section>
      <section className={styles.profileSection}>
        <h3 className={styles.sectionTitle}>{t('customers.kycStatus')}</h3>
        <p className={styles.kycText}>{t('customers.kycVerified')}</p>
      </section>
    </div>
  );
}

function AccountsTab({ customerId }: { customerId: string }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data: accounts, isLoading } = useQuery({
    queryKey: ['core', 'customer', customerId, 'accounts'],
    queryFn: () => getCustomerAccounts(customerId),
  });

  const cols: ColumnDef<CoreAccount>[] = [
    { id: 'id', header: t('customers.accId'), accessorKey: 'id' },
    { id: 'currency', header: t('customers.accCurrency'), accessorKey: 'currency' },
    { id: 'balance', header: t('customers.accBalance'), accessorKey: 'balance', numeric: true, render: (r) => formatNumber(r.balance, r.currency) },
    { id: 'status', header: t('customers.accStatus'), accessorKey: 'status' },
  ];

  if (isLoading) return <div className={styles.tabSkeleton} />;
  if (!accounts?.length) return <EmptyState message={t('accounts.noAccounts')} />;

  return (
    <DataTable<CoreAccount>
      columns={cols}
      data={accounts}
      onRowClick={(row) => navigate(`/core/accounts/${row.id}`)}
      getRowId={(r) => r.id}
    />
  );
}

function CardsTab({ customerId }: { customerId: string }) {
  const { t } = useTranslation();
  const { data: cards, isLoading } = useQuery({
    queryKey: ['core', 'customer', customerId, 'cards'],
    queryFn: () => getCustomerCards(customerId),
  });

  const cols: ColumnDef<CardDetail>[] = [
    { id: 'maskedPan', header: t('customers.cardMaskedPan'), accessorKey: 'maskedPan' },
    { id: 'status', header: t('customers.cardStatus'), accessorKey: 'status' },
    { id: 'product', header: t('customers.cardProduct'), accessorKey: 'product' },
  ];

  if (isLoading) return <div className={styles.tabSkeleton} />;
  if (!cards?.length) return <EmptyState />;

  return <DataTable<CardDetail> columns={cols} data={cards} getRowId={(r) => r.id} />;
}

function PaymentsTab({ customerId }: { customerId: string }) {
  const { t } = useTranslation();
  const { data: payments, isLoading } = useQuery({
    queryKey: ['core', 'customer', customerId, 'payments'],
    queryFn: () => getCustomerPayments(customerId),
  });

  const cols: ColumnDef<Payment>[] = [
    { id: 'id', header: t('customers.payId'), accessorKey: 'id' },
    { id: 'amount', header: t('customers.payAmount'), accessorKey: 'amount', numeric: true, render: (r) => formatNumber(r.amount, r.currency) },
    { id: 'currency', header: t('customers.payCurrency'), accessorKey: 'currency' },
    { id: 'status', header: t('customers.payStatus'), accessorKey: 'status' },
  ];

  if (isLoading) return <div className={styles.tabSkeleton} />;
  if (!payments?.length) return <EmptyState />;

  return <DataTable<Payment> columns={cols} data={payments} getRowId={(r) => r.id} />;
}

function CasesTab({ customerId }: { customerId: string }) {
  const { t } = useTranslation();
  const { data: cases, isLoading } = useQuery({
    queryKey: ['core', 'customer', customerId, 'cases'],
    queryFn: () => getCustomerCases(customerId),
  });

  const cols: ColumnDef<CrmCase>[] = [
    { id: 'id', header: t('customers.caseId'), accessorKey: 'id' },
    { id: 'subject', header: t('customers.caseSubject'), accessorKey: 'subject' },
    { id: 'status', header: t('customers.caseStatus'), accessorKey: 'status' },
  ];

  if (isLoading) return <div className={styles.tabSkeleton} />;
  if (!cases?.length) return <EmptyState />;

  return <DataTable<CrmCase> columns={cols} data={cases} getRowId={(r) => r.id} />;
}

function formatNumber(value: number, currency?: string): string {
  return new Intl.NumberFormat(undefined, {
    style: currency ? 'currency' : 'decimal',
    currency: currency || undefined,
  }).format(value);
}
