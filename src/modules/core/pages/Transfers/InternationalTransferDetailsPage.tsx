import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { EntityHeader } from '../../../../shared/components/EntityHeader';
import { PermissionGuard } from '../../../../shared/components/PermissionGuard';
import Button from '../../../../components/common/Button/Button';
import { PERMISSIONS } from '../../../../constants/permissions';
import { useAuth } from '../../../../contexts/AuthContext';
import {
  getInternationalTransferById,
  getInternationalTransferPayload,
  retryInternationalTransfer,
  cancelInternationalTransfer,
} from '../../api/internationalTransfersApi';
import type { InternationalTransfer } from '../../../../types/entities';
import styles from './InternationalTransferDetailsPage.module.css';

type TabId = 'overview' | 'timeline' | 'payload' | 'actions';

export default function InternationalTransferDetailsPage() {
  const { transferId } = useParams<{ transferId: string }>();
  const { t } = useTranslation();
  const navigate = useNavigate();

  const { data: transfer, isLoading, isError } = useQuery({
    queryKey: ['core', 'transfer', transferId],
    queryFn: () => getInternationalTransferById(transferId!),
    enabled: !!transferId,
  });

  if (!transferId) {
    navigate('/core/transfers/international', { replace: true });
    return null;
  }

  const content = (
    <div className={styles.page}>
      {isLoading && <div className={styles.skeleton} />}
      {isError && <div className={styles.error}>{t('transfers.errorLoad')}</div>}
      {transfer && (
        <>
          <EntityHeader
            title={t('transfers.detailTitle', { id: transfer.transferId }) as string}
            subtitle={`${transfer.customerName} (${transfer.customerId}) · ${transfer.country} ${transfer.currency}`}
            status={transfer.status}
            badges={[
              { label: transfer.providerKey },
              { label: formatMoney(transfer.amount, transfer.currency) },
              { label: `${t('transfers.fees')}: ${transfer.fees.total.toFixed(2)}` },
            ]}
          />
          <TabsSection transferId={transferId} transfer={transfer} />
        </>
      )}
      {!isLoading && !transfer && !isError && <div className={styles.error}>{t('transfers.notFound')}</div>}
    </div>
  );

  return (
    <PermissionGuard permission={PERMISSIONS.CORE_TRANSFERS_INTERNATIONAL_READ}>
      {content}
    </PermissionGuard>
  );
}

function TabsSection({ transferId, transfer }: { transferId: string; transfer: InternationalTransfer }) {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<TabId>('overview');

  const tabs: { id: TabId; key: string }[] = [
    { id: 'overview', key: 'transfers.tabOverview' },
    { id: 'timeline', key: 'transfers.tabTimeline' },
    { id: 'payload', key: 'transfers.tabPayload' },
    { id: 'actions', key: 'transfers.tabActions' },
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
        {activeTab === 'overview' && <OverviewTab transfer={transfer} />}
        {activeTab === 'timeline' && <TimelineTab transfer={transfer} />}
        {activeTab === 'payload' && <PayloadTab transferId={transferId} />}
        {activeTab === 'actions' && <ActionsTab transferId={transferId} transfer={transfer} />}
      </div>
    </div>
  );
}

function OverviewTab({ transfer }: { transfer: InternationalTransfer }) {
  const { t } = useTranslation();
  return (
    <dl className={styles.dl}>
      <dt>{t('transfers.sourceAccount')}</dt>
      <dd>{transfer.sourceAccountId}</dd>
      <dt>{t('transfers.beneficiary')}</dt>
      <dd>{transfer.beneficiaryName} ({transfer.beneficiaryId})</dd>
      <dt>{t('transfers.amount')}</dt>
      <dd>{formatMoney(transfer.amount, transfer.currency)}</dd>
      <dt>{t('transfers.fees')}</dt>
      <dd>bank: {transfer.fees.bankFee}, provider: {transfer.fees.providerFee}, fx: {transfer.fees.fxFee.toFixed(2)}, total: {transfer.fees.total.toFixed(2)}</dd>
      {transfer.fxRate != null && (
        <>
          <dt>{t('transfers.fxRate')}</dt>
          <dd>{transfer.fxRate}</dd>
        </>
      )}
      {transfer.purpose && (
        <>
          <dt>{t('transfers.purpose')}</dt>
          <dd>{transfer.purpose}</dd>
        </>
      )}
    </dl>
  );
}

function TimelineTab({ transfer }: { transfer: InternationalTransfer }) {
  return (
    <ul className={styles.timeline}>
      {transfer.timeline.map((e, i) => (
        <li key={i} className={styles.timelineItem}>
          <span className={styles.timelineAt}>{formatDate(e.at)}</span>
          <span className={styles.timelineStatus}>{e.status}</span>
          {e.note && <span className={styles.timelineNote}>{e.note}</span>}
        </li>
      ))}
    </ul>
  );
}

function PayloadTab({ transferId }: { transferId: string }) {
  const { t } = useTranslation();
  const { hasPermission } = useAuth();
  const { data: payload, isLoading } = useQuery({
    queryKey: ['core', 'transfer', transferId, 'payload'],
    queryFn: () => getInternationalTransferPayload(transferId),
    enabled: hasPermission(PERMISSIONS.CORE_TRANSFERS_INTERNATIONAL_PAYLOAD_VIEW),
  });

  if (!hasPermission(PERMISSIONS.CORE_TRANSFERS_INTERNATIONAL_PAYLOAD_VIEW)) {
    return <p className={styles.permissionNote}>{t('common.permissionDenied')}</p>;
  }
  if (isLoading) return <div className={styles.skeleton} />;
  if (!payload) return null;
  return (
    <div className={styles.payload}>
      <h4>{t('transfers.request')}</h4>
      <pre>{JSON.stringify(payload.request, null, 2)}</pre>
      <h4>{t('transfers.response')}</h4>
      <pre>{JSON.stringify(payload.response, null, 2)}</pre>
    </div>
  );
}

function ActionsTab({ transferId, transfer }: { transferId: string; transfer: InternationalTransfer }) {
  const { t } = useTranslation();
  const { hasPermission } = useAuth();
  const queryClient = useQueryClient();
  const canRetry = hasPermission(PERMISSIONS.CORE_TRANSFERS_INTERNATIONAL_RETRY);
  const canCancel = hasPermission(PERMISSIONS.CORE_TRANSFERS_INTERNATIONAL_CANCEL);
  const retryMutation = useMutation({
    mutationFn: () => retryInternationalTransfer(transferId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['core', 'transfer', transferId] }),
  });
  const cancelMutation = useMutation({
    mutationFn: () => cancelInternationalTransfer(transferId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['core', 'transfer', transferId] }),
  });
  const isFinal = transfer.status === 'DELIVERED' || transfer.status === 'CANCELED' || transfer.status === 'FAILED';

  return (
    <div className={styles.actions}>
      {canRetry && !isFinal && (
        <Button variant="outline" onClick={() => retryMutation.mutate()} disabled={retryMutation.isPending}>
          {t('transfers.retry')}
        </Button>
      )}
      {canCancel && !isFinal && (
        <Button variant="danger" onClick={() => cancelMutation.mutate()} disabled={cancelMutation.isPending}>
          {t('transfers.cancel')}
        </Button>
      )}
      {isFinal && <p className={styles.hint}>{t('transfers.noActionsAvailable')}</p>}
    </div>
  );
}

function formatDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat(undefined, { dateStyle: 'short', timeStyle: 'short' }).format(new Date(iso));
  } catch {
    return iso;
  }
}
function formatMoney(value: number, currency: string): string {
  return new Intl.NumberFormat(undefined, { style: 'currency', currency }).format(value);
}
