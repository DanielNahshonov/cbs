import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { EntityHeader } from '../../../../shared/components/EntityHeader';
import { PermissionGuard } from '../../../../shared/components/PermissionGuard';
import { DataTable } from '../../../../shared/components/DataTable';
import { EmptyState } from '../../../../shared/components/EmptyState';
import { FiltersPanel } from '../../../../shared/components/FiltersPanel';
import type { FilterField } from '../../../../shared/types/listPage';
import type { ColumnDef } from '../../../../shared/types/listPage';
import type { FilterValues } from '../../../../shared/types/listPage';
import { PERMISSIONS } from '../../../../constants/permissions';
import {
  getAccountById,
  getAccountTransactions,
  getAccountStatements,
  generateAccountStatement,
  getAccountLimits,
  updateAccountLimits,
  getAccountHolds,
  createAccountHold,
  releaseAccountHold,
} from '../../api/accountsApi';
import type { CoreAccount, AccountTransaction, AccountLimit, AccountHold } from '../../../../types/entities';
import { useAuth } from '../../../../contexts/AuthContext';
import Button from '../../../../components/common/Button/Button';
import styles from './AccountDetailsPage.module.css';

export default function AccountDetailsPage() {
  const { accountId } = useParams<{ accountId: string }>();
  const { t } = useTranslation();
  const navigate = useNavigate();

  const { data: account, isLoading: loadingAccount, isError: errorAccount } = useQuery({
    queryKey: ['core', 'account', accountId],
    queryFn: () => getAccountById(accountId!),
    enabled: !!accountId,
  });

  if (!accountId) {
    navigate('/core/accounts', { replace: true });
    return null;
  }

  const content = (
    <div className={styles.page}>
      {loadingAccount && (
        <div className={styles.skeleton} aria-hidden>
          <div className={styles.skeletonTitle} />
          <div className={styles.skeletonLine} />
        </div>
      )}

      {errorAccount && (
        <div className={styles.error} role="alert">
          {t('accounts.errorLoad')}
        </div>
      )}

      {account && (
        <>
          <EntityHeader
            title={t('accounts.detailTitle', { id: account.accountId ?? account.id }) as string}
            subtitle={`${t('accounts.customerLabel')}: ${account.customerName ?? account.customerId} (${account.customerId})`}
            status={account.status}
            badges={[
              { label: account.currency },
              { label: account.product ?? account.productId ?? '—' },
            ]}
          />

          <TabsSection accountId={accountId} account={account} />
        </>
      )}

      {!loadingAccount && !account && !errorAccount && (
        <div className={styles.error}>{t('accounts.notFound')}</div>
      )}
    </div>
  );

  return (
    <PermissionGuard permission={PERMISSIONS.CORE_ACCOUNTS_READ}>
      {content}
    </PermissionGuard>
  );
}

type TabId = 'summary' | 'transactions' | 'statements' | 'limits' | 'holds';

function TabsSection({ accountId, account }: { accountId: string; account: CoreAccount }) {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<TabId>('summary');

  const tabs: { id: TabId; key: string }[] = [
    { id: 'summary', key: 'accounts.tabSummary' },
    { id: 'transactions', key: 'accounts.tabTransactions' },
    { id: 'statements', key: 'accounts.tabStatements' },
    { id: 'limits', key: 'accounts.tabLimits' },
    { id: 'holds', key: 'accounts.tabHolds' },
  ];

  return (
    <div className={styles.tabs}>
      <div className={styles.tabList} role="tablist">
        {tabs.map(({ id, key }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={activeTab === id}
            className={activeTab === id ? styles.tabActive : styles.tab}
            onClick={() => setActiveTab(id)}
          >
            {t(key)}
          </button>
        ))}
      </div>
      <div className={styles.tabPanel}>
        {activeTab === 'summary' && <SummaryTab account={account} />}
        {activeTab === 'transactions' && <TransactionsTab accountId={accountId} />}
        {activeTab === 'statements' && <StatementsTab accountId={accountId} />}
        {activeTab === 'limits' && <LimitsTab accountId={accountId} />}
        {activeTab === 'holds' && <HoldsTab accountId={accountId} />}
      </div>
    </div>
  );
}

function SummaryTab({ account }: { account: CoreAccount }) {
  const { t } = useTranslation();
  return (
    <div className={styles.summary}>
      <dl className={styles.dl}>
        <dt>{t('accounts.colBalance')}</dt>
        <dd>{formatMoney(account.balance, account.currency)}</dd>
        <dt>{t('accounts.colProduct')}</dt>
        <dd>{account.product ?? account.productId ?? '—'}</dd>
        <dt>{t('accounts.createdAt')}</dt>
        <dd>{formatDate(account.createdAt)}</dd>
        <dt>{t('accounts.updatedAt')}</dt>
        <dd>{formatDate(account.updatedAt ?? account.createdAt)}</dd>
      </dl>
    </div>
  );
}

function TransactionsTab({ accountId }: { accountId: string }) {
  const { t } = useTranslation();
  const { hasPermission } = useAuth();
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState<FilterValues>({});
  const pageSize = 10;

  const filterSchema: FilterField[] = [
    { name: 'dateFrom', label: t('accounts.txDateFrom'), type: 'date' },
    { name: 'dateTo', label: t('accounts.txDateTo'), type: 'date' },
    { name: 'status', label: t('accounts.txStatus'), type: 'select', options: [{ label: t('accounts.txStatusCompleted'), value: 'completed' }, { label: t('accounts.txStatusPending'), value: 'pending' }] },
    { name: 'channel', label: t('accounts.txChannel'), type: 'select', options: [{ label: 'MASAV', value: 'MASAV' }, { label: 'SWIFT', value: 'SWIFT' }, { label: 'INTERNAL', value: 'INTERNAL' }] },
    { name: 'minAmount', label: t('accounts.txMinAmount'), type: 'number' },
    { name: 'maxAmount', label: t('accounts.txMaxAmount'), type: 'number' },
    { name: 'search', label: t('accounts.txSearch'), type: 'text' },
  ];

  const { data, isLoading } = useQuery({
    queryKey: ['core', 'account', accountId, 'transactions', page, filters],
    queryFn: () => getAccountTransactions(accountId, { page, pageSize, filters: Object.keys(filters).length ? filters : undefined }),
  });

  const cols: ColumnDef<AccountTransaction>[] = [
    { id: 'id', header: t('accounts.txId'), accessorKey: 'id' },
    { id: 'valueDate', header: t('accounts.txValueDate'), accessorKey: 'valueDate' },
    { id: 'amount', header: t('accounts.txAmount'), accessorKey: 'amount', numeric: true, render: (r) => formatMoney(r.amount, r.currency) },
    { id: 'direction', header: t('accounts.txDirection'), accessorKey: 'direction' },
    { id: 'channel', header: t('accounts.txChannel'), accessorKey: 'channel' },
    { id: 'status', header: t('accounts.txStatus'), accessorKey: 'status' },
    { id: 'reference', header: t('accounts.txReference'), accessorKey: 'reference' },
  ];

  return (
    <div>
      {hasPermission(PERMISSIONS.CORE_ACCOUNTS_TRANSACTIONS_EXPORT) && (
        <div className={styles.toolbar}>
          <Button variant="outline" size="small">{t('common.export')}</Button>
        </div>
      )}
      <FiltersPanel schema={filterSchema} onSubmit={setFilters} onReset={() => setFilters({})} />
      {isLoading && <div className={styles.tabSkeleton} />}
      {!isLoading && data && data.data.length === 0 && <EmptyState />}
      {!isLoading && data && data.data.length > 0 && (
        <DataTable<AccountTransaction>
          columns={cols}
          data={data.data}
          pagination={{ page, pageSize, total: data.total }}
          onPageChange={(p) => setPage(p)}
          getRowId={(r) => r.id}
        />
      )}
    </div>
  );
}

function StatementsTab({ accountId }: { accountId: string }) {
  const { t } = useTranslation();
  const { hasPermission } = useAuth();
  const queryClient = useQueryClient();
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const { data: statements, isLoading } = useQuery({
    queryKey: ['core', 'account', accountId, 'statements'],
    queryFn: () => getAccountStatements(accountId),
  });

  const generateMutation = useMutation({
    mutationFn: () => generateAccountStatement(accountId, fromDate, toDate),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['core', 'account', accountId, 'statements'] });
    },
  });

  const canGenerate = hasPermission(PERMISSIONS.CORE_ACCOUNTS_STATEMENTS_GENERATE);

  if (isLoading) return <div className={styles.tabSkeleton} />;

  return (
    <div>
      {canGenerate && (
        <div className={styles.statementForm}>
          <h4>{t('accounts.generateStatement')}</h4>
          <div className={styles.formRow}>
            <input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} aria-label={t('accounts.fromDate')} />
            <input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} aria-label={t('accounts.toDate')} />
            <Button size="small" onClick={() => generateMutation.mutate()} disabled={!fromDate || !toDate || generateMutation.isPending}>
              {generateMutation.isPending ? t('common.loading') : t('accounts.generate')}
            </Button>
          </div>
        </div>
      )}
      {!canGenerate && <p className={styles.permissionNote}>{t('common.permissionDenied')}</p>}
      <h4>{t('accounts.statementsList')}</h4>
      {!statements?.length && <EmptyState message={t('accounts.noStatements')} />}
      {statements && statements.length > 0 && (
        <ul className={styles.statementList}>
          {statements.map((s) => (
            <li key={s.id} className={styles.statementItem}>
              <span>{s.fromDate} – {s.toDate}</span>
              <Button variant="outline" size="small">{t('accounts.download')}</Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function LimitsTab({ accountId }: { accountId: string }) {
  const { t } = useTranslation();
  const { hasPermission } = useAuth();
  const queryClient = useQueryClient();
  const canRead = hasPermission(PERMISSIONS.CORE_ACCOUNTS_LIMITS_READ);
  const canUpdate = hasPermission(PERMISSIONS.CORE_ACCOUNTS_LIMITS_UPDATE);

  const { data: limits, isLoading } = useQuery({
    queryKey: ['core', 'account', accountId, 'limits'],
    queryFn: () => getAccountLimits(accountId),
    enabled: canRead,
  });

  const [editDaily, setEditDaily] = useState('');
  const [editMonthly, setEditMonthly] = useState('');
  const [editPerTx, setEditPerTx] = useState('');

  const updateMutation = useMutation({
    mutationFn: (payload: AccountLimit) => updateAccountLimits(accountId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['core', 'account', accountId, 'limits'] });
    },
  });

  if (!canRead) return <p className={styles.permissionNote}>{t('common.permissionDenied')}</p>;
  if (isLoading) return <div className={styles.tabSkeleton} />;

  const daily = limits?.daily ?? 0;
  const monthly = limits?.monthly ?? 0;
  const perTx = limits?.perTx ?? 0;

  return (
    <div>
      <dl className={styles.dl}>
        <dt>{t('accounts.limitDaily')}</dt>
        <dd>{formatNumber(daily)}</dd>
        <dt>{t('accounts.limitMonthly')}</dt>
        <dd>{formatNumber(monthly)}</dd>
        <dt>{t('accounts.limitPerTx')}</dt>
        <dd>{formatNumber(perTx)}</dd>
      </dl>
      {canUpdate && (
        <div className={styles.limitsForm}>
          <h4>{t('accounts.updateLimits')}</h4>
          <div className={styles.formRow}>
            <input type="number" placeholder={t('accounts.limitDaily')} value={editDaily} onChange={(e) => setEditDaily(e.target.value)} />
            <input type="number" placeholder={t('accounts.limitMonthly')} value={editMonthly} onChange={(e) => setEditMonthly(e.target.value)} />
            <input type="number" placeholder={t('accounts.limitPerTx')} value={editPerTx} onChange={(e) => setEditPerTx(e.target.value)} />
            <Button size="small" onClick={() => updateMutation.mutate({
              daily: editDaily ? Number(editDaily) : undefined,
              monthly: editMonthly ? Number(editMonthly) : undefined,
              perTx: editPerTx ? Number(editPerTx) : undefined,
            })} disabled={updateMutation.isPending}>
              {updateMutation.isPending ? t('common.loading') : t('common.save')}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

function HoldsTab({ accountId }: { accountId: string }) {
  const { t } = useTranslation();
  const { hasPermission } = useAuth();
  const queryClient = useQueryClient();
  const canRead = hasPermission(PERMISSIONS.CORE_ACCOUNTS_HOLDS_READ);
  const canCreate = hasPermission(PERMISSIONS.CORE_ACCOUNTS_HOLDS_CREATE);
  const canRelease = hasPermission(PERMISSIONS.CORE_ACCOUNTS_HOLDS_DELETE);
  const [reason, setReason] = useState('');
  const [amount, setAmount] = useState('');

  const { data: holds, isLoading } = useQuery({
    queryKey: ['core', 'account', accountId, 'holds'],
    queryFn: () => getAccountHolds(accountId),
    enabled: canRead,
  });

  const createMutation = useMutation({
    mutationFn: () => createAccountHold(accountId, { reason, amount: amount ? Number(amount) : undefined }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['core', 'account', accountId, 'holds'] });
      setReason('');
      setAmount('');
    },
  });

  const releaseMutation = useMutation({
    mutationFn: (holdId: string) => releaseAccountHold(accountId, holdId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['core', 'account', accountId, 'holds'] });
    },
  });

  if (!canRead) return <p className={styles.permissionNote}>{t('common.permissionDenied')}</p>;
  if (isLoading) return <div className={styles.tabSkeleton} />;

  const cols: ColumnDef<AccountHold>[] = [
    { id: 'id', header: t('accounts.holdId'), accessorKey: 'id' },
    { id: 'reason', header: t('accounts.holdReason'), accessorKey: 'reason' },
    { id: 'amount', header: t('accounts.holdAmount'), accessorKey: 'amount', numeric: true, render: (r) => r.amount != null ? formatNumber(r.amount) : '—' },
    { id: 'status', header: t('accounts.holdStatus'), accessorKey: 'status' },
    { id: 'createdAt', header: t('accounts.holdCreated'), accessorKey: 'createdAt', render: (r) => formatDate(r.createdAt) },
    ...(canRelease ? [{
      id: 'actions',
      header: t('common.edit'),
      accessorKey: 'id' as keyof AccountHold,
      render: (r: AccountHold) => (
        <Button variant="outline" size="small" onClick={(e) => { e.stopPropagation(); releaseMutation.mutate(r.id); }} disabled={releaseMutation.isPending}>
          {t('accounts.releaseHold')}
        </Button>
      ),
    } as ColumnDef<AccountHold>] : []),
  ];

  return (
    <div>
      {canCreate && (
        <div className={styles.holdForm}>
          <h4>{t('accounts.createHold')}</h4>
          <div className={styles.formRow}>
            <input type="text" placeholder={t('accounts.holdReason')} value={reason} onChange={(e) => setReason(e.target.value)} />
            <input type="number" placeholder={t('accounts.holdAmount')} value={amount} onChange={(e) => setAmount(e.target.value)} />
            <Button size="small" onClick={() => createMutation.mutate()} disabled={!reason.trim() || createMutation.isPending}>
              {createMutation.isPending ? t('common.loading') : t('accounts.createHold')}
            </Button>
          </div>
        </div>
      )}
      <h4>{t('accounts.holdsList')}</h4>
      {!holds?.length && <EmptyState message={t('accounts.noHolds')} />}
      {holds && holds.length > 0 && (
        <DataTable<AccountHold>
          columns={cols}
          data={holds}
          getRowId={(r) => r.id}
        />
      )}
      {holds && holds.length > 0 && canRelease && (
        <p className={styles.hint}>{t('accounts.holdReleaseHint')}</p>
      )}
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

function formatMoney(value: number, currency: string): string {
  return new Intl.NumberFormat(undefined, { style: 'currency', currency }).format(value);
}

function formatNumber(value: number): string {
  return new Intl.NumberFormat(undefined).format(value);
}
