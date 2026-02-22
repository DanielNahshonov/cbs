import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation } from '@tanstack/react-query';
import { PermissionGuard } from '../../../../shared/components/PermissionGuard';
import Button from '../../../../components/common/Button/Button';
import { PERMISSIONS } from '../../../../constants/permissions';
import { useAuth } from '../../../../contexts/AuthContext';
import { getCustomers } from '../../api/customersApi';
import { getCustomerAccounts } from '../../api/customersApi';
import { getBeneficiaries } from '../../api/beneficiariesApi';
import {
  previewInternationalTransfer,
  createInternationalTransfer,
  type CreateTransferPayload,
} from '../../api/internationalTransfersApi';
import type { InternationalTransfer, IntlTransferProviderKey } from '../../../../types/entities';
import type { Beneficiary } from '../../../../types/entities';
import type { TransferPreview } from '../../../../types/entities';
import type { Customer } from '../../../../types/entities';
import type { CoreAccount } from '../../../../types/entities';
import styles from './InternationalTransferNewPage.module.css';

const STEPS = 5;

export default function InternationalTransferNewPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [customerId, setCustomerId] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [sourceAccountId, setSourceAccountId] = useState('');
  const [beneficiaryId, setBeneficiaryId] = useState('');
  const [beneficiaryName, setBeneficiaryName] = useState('');
  const [country, setCountry] = useState('');
  const [currency, setCurrency] = useState('');
  const [amount, setAmount] = useState('');
  const [purpose, setPurpose] = useState('');
  const [providerOverride, setProviderOverride] = useState<IntlTransferProviderKey | ''>('');
  const [bankFeeOverride, setBankFeeOverride] = useState('');
  const [providerFeeOverride, setProviderFeeOverride] = useState('');
  const { hasPermission } = useAuth();

  const { data: customersData } = useQuery({
    queryKey: ['core', 'customers', 'wizard'],
    queryFn: () => getCustomers({ page: 1, pageSize: 100 }),
  });
  const customers = (customersData?.data ?? []) as (Customer & { customerId?: string })[];

  const { data: accounts } = useQuery({
    queryKey: ['core', 'customer', customerId, 'accounts'],
    queryFn: () => getCustomerAccounts(customerId),
    enabled: !!customerId,
  });
  const accountList = (accounts ?? []) as CoreAccount[];

  const { data: beneficiariesData } = useQuery({
    queryKey: ['core', 'beneficiaries', customerId],
    queryFn: () => getBeneficiaries({ page: 1, pageSize: 100, filters: { customerId } }),
    enabled: !!customerId,
  });
  const beneficiaries = (beneficiariesData?.data ?? []) as Beneficiary[];

  const sourceCurrency = accountList.find((a) => a.id === sourceAccountId)?.currency ?? 'ILS';
  const amountNum = parseFloat(amount);
  const isValidAmount = !Number.isNaN(amountNum) && amountNum > 0;

  const { data: preview, refetch: refetchPreview } = useQuery({
    queryKey: ['preview', country, currency, amountNum, sourceCurrency, providerOverride || null, bankFeeOverride, providerFeeOverride],
    queryFn: () =>
      previewInternationalTransfer({
        country,
        currency,
        amount: amountNum,
        sourceCurrency,
        providerKeyOverride: providerOverride || undefined,
        feesOverride:
          hasPermission(PERMISSIONS.CORE_TRANSFERS_INTERNATIONAL_FEES_OVERRIDE) && (bankFeeOverride || providerFeeOverride)
            ? {
                bankFee: bankFeeOverride ? parseFloat(bankFeeOverride) : undefined,
                providerFee: providerFeeOverride ? parseFloat(providerFeeOverride) : undefined,
              }
            : undefined,
      }),
    enabled: step >= 4 && isValidAmount && !!country && !!currency,
  });
  const previewData = preview as TransferPreview | undefined;

  useEffect(() => {
    if (step >= 4 && isValidAmount) refetchPreview();
  }, [step, amountNum, country, currency, providerOverride, bankFeeOverride, providerFeeOverride, refetchPreview, isValidAmount]);

  const createMutation = useMutation({
    mutationFn: (payload: CreateTransferPayload) => createInternationalTransfer(payload),
    onSuccess: (transfer: InternationalTransfer) => {
      navigate(`/core/transfers/international/${transfer.transferId}`, { replace: true });
      if (typeof window !== 'undefined') window.alert(t('transfers.created'));
    },
  });

  const hasFail = previewData?.checks.some((c) => c.status === 'FAIL') ?? false;
  const canConfirm = !hasFail && !!customerId && !!sourceAccountId && !!beneficiaryId && !!country && !!currency && isValidAmount;

  const handleConfirm = () => {
    if (!canConfirm) return;
    createMutation.mutate({
      customerId,
      customerName,
      sourceAccountId,
      beneficiaryId,
      beneficiaryName,
      country,
      currency,
      amount: amountNum,
      purpose: purpose || undefined,
      providerKey: (providerOverride as IntlTransferProviderKey) || previewData?.providerKey,
      feesOverride:
        hasPermission(PERMISSIONS.CORE_TRANSFERS_INTERNATIONAL_FEES_OVERRIDE) && (bankFeeOverride || providerFeeOverride)
          ? {
              bankFee: bankFeeOverride ? parseFloat(bankFeeOverride) : undefined,
              providerFee: providerFeeOverride ? parseFloat(providerFeeOverride) : undefined,
            }
          : undefined,
    });
  };

  return (
    <PermissionGuard permission={PERMISSIONS.CORE_TRANSFERS_INTERNATIONAL_CREATE}>
      <div className={styles.wizard}>
        <h1>{t('transfers.newTransfer')}</h1>
        <div className={styles.steps}>
          {[1, 2, 3, 4, 5].map((s) => (
            <button key={s} type="button" className={step === s ? styles.stepActive : styles.step} onClick={() => setStep(s)}>
              {t('transfers.step', { n: s })}
            </button>
          ))}
        </div>

        {step === 1 && (
          <div className={styles.panel}>
            <h3>{t('transfers.step1Title')}</h3>
            <label>{t('transfers.customer')}</label>
            <select value={customerId} onChange={(e) => { const c = customers.find((x) => (x.id ?? (x as { customerId?: string }).customerId) === e.target.value); setCustomerId(e.target.value); setCustomerName(c?.name ?? ''); setSourceAccountId(''); }}>
              <option value="">{t('transfers.selectCustomer')}</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>{(c as { customerId?: string }).customerId ?? c.id} – {c.name}</option>
              ))}
            </select>
            <label>{t('transfers.sourceAccount')}</label>
            <select value={sourceAccountId} onChange={(e) => setSourceAccountId(e.target.value)} disabled={!customerId}>
              <option value="">{t('transfers.selectAccount')}</option>
              {accountList.map((a) => (
                <option key={a.id} value={a.id}>{a.id} – {a.currency} ({formatMoney(a.balance, a.currency)})</option>
              ))}
            </select>
          </div>
        )}

        {step === 2 && (
          <div className={styles.panel}>
            <h3>{t('transfers.step2Title')}</h3>
            <label>{t('transfers.beneficiary')}</label>
            <select
              value={beneficiaryId}
              onChange={(e) => {
                const b = beneficiaries.find((x) => x.beneficiaryId === e.target.value);
                setBeneficiaryId(e.target.value);
                setBeneficiaryName(b?.name ?? '');
                if (b) { setCountry(b.country); setCurrency(b.currency); }
              }}
              disabled={!customerId}
            >
              <option value="">{t('transfers.selectBeneficiary')}</option>
              {beneficiaries.map((b) => (
                <option key={b.beneficiaryId} value={b.beneficiaryId}>{b.name} – {b.country} {b.currency}</option>
              ))}
            </select>
            <p className={styles.hint}>{t('transfers.createBeneficiaryHint')}</p>
          </div>
        )}

        {step === 3 && (
          <div className={styles.panel}>
            <h3>{t('transfers.step3Title')}</h3>
            <label>{t('transfers.country')}</label>
            <select value={country} onChange={(e) => setCountry(e.target.value)}>
              <option value="">—</option>
              <option value="TH">TH (Thailand)</option>
              <option value="IN">IN (India)</option>
              <option value="CN">CN (China)</option>
            </select>
            <label>{t('transfers.currency')}</label>
            <select value={currency} onChange={(e) => setCurrency(e.target.value)}>
              <option value="">—</option>
              <option value="THB">THB</option>
              <option value="INR">INR</option>
              <option value="CNY">CNY</option>
            </select>
            <label>{t('transfers.amount')}</label>
            <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} min="1" step="1" />
            <label>{t('transfers.purpose')}</label>
            <input type="text" value={purpose} onChange={(e) => setPurpose(e.target.value)} placeholder={t('transfers.purposePlaceholder')} />
          </div>
        )}

        {step === 4 && (
          <div className={styles.panel}>
            <h3>{t('transfers.step4Title')}</h3>
            {previewData && (
              <>
                {hasPermission(PERMISSIONS.CORE_TRANSFERS_INTERNATIONAL_ROUTE_OVERRIDE) && (
                  <>
                    <label>{t('transfers.providerOverride')}</label>
                    <select value={providerOverride} onChange={(e) => setProviderOverride(e.target.value as IntlTransferProviderKey | '')}>
                      <option value="">{t('transfers.auto')}</option>
                      <option value="SMART_SWIFT">SmartSwift</option>
                      <option value="THUNES">Thunes</option>
                      <option value="CHINA_BANK">China Bank</option>
                      <option value="OTHER">Other</option>
                    </select>
                  </>
                )}
                <p><strong>{t('transfers.provider')}:</strong> {previewData.providerKey} – {previewData.reason}</p>
                <p><strong>{t('transfers.fees')}:</strong> bank {previewData.fees.bankFee}, provider {previewData.fees.providerFee}, fx {previewData.fees.fxFee.toFixed(2)} = total {previewData.fees.total.toFixed(2)}</p>
                {hasPermission(PERMISSIONS.CORE_TRANSFERS_INTERNATIONAL_FEES_OVERRIDE) && (
                  <div className={styles.feeOverrides}>
                    <input type="number" placeholder={t('transfers.bankFee')} value={bankFeeOverride} onChange={(e) => setBankFeeOverride(e.target.value)} />
                    <input type="number" placeholder={t('transfers.providerFee')} value={providerFeeOverride} onChange={(e) => setProviderFeeOverride(e.target.value)} />
                  </div>
                )}
                <h4>{t('transfers.checks')}</h4>
                <ul>
                  {previewData.checks.map((c, i) => (
                    <li key={i} className={c.status === 'FAIL' ? styles.checkFail : c.status === 'WARN' ? styles.checkWarn : styles.checkPass}>
                      {c.name}: {t(`transfers.check${c.status}`)} {c.note && ` – ${c.note}`}
                    </li>
                  ))}
                </ul>
                {hasFail && <p className={styles.error}>{t('transfers.hasFailBlock')}</p>}
              </>
            )}
            {!previewData && isValidAmount && <p>{t('common.loading')}</p>}
          </div>
        )}

        {step === 5 && (
          <div className={styles.panel}>
            <h3>{t('transfers.step5Title')}</h3>
            <p>{t('transfers.confirmSummary', { customer: customerName, beneficiary: beneficiaryName, amount: amountNum, currency })}</p>
            <Button onClick={handleConfirm} disabled={!canConfirm || createMutation.isPending}>
              {createMutation.isPending ? t('common.loading') : t('common.confirm')}
            </Button>
            {!canConfirm && hasFail && <p className={styles.error}>{t('transfers.hasFailBlock')}</p>}
          </div>
        )}

        <div className={styles.nav}>
          {step > 1 && <Button variant="outline" onClick={() => setStep(step - 1)}>{t('common.back')}</Button>}
          {step < STEPS && <Button onClick={() => setStep(step + 1)} disabled={(step === 1 && (!customerId || !sourceAccountId)) || (step === 2 && !beneficiaryId) || (step === 3 && !isValidAmount)}>{t('common.next')}</Button>}
        </div>
      </div>
    </PermissionGuard>
  );
}

function formatMoney(value: number, currency: string): string {
  return new Intl.NumberFormat(undefined, { style: 'currency', currency }).format(value);
}
