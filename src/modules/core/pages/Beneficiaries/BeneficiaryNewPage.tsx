import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import { useMutation, useQuery } from '@tanstack/react-query';
import { PermissionGuard } from '../../../../shared/components/PermissionGuard';
import Button from '../../../../components/common/Button/Button';
import { PERMISSIONS } from '../../../../constants/permissions';
import { createBeneficiary } from '../../api/beneficiariesApi';
import { getCustomers } from '../../api/customersApi';
import type { CreateBeneficiaryPayload } from '../../api/beneficiariesApi';
import type { Customer } from '../../../../types/entities';
import styles from './BeneficiaryNewPage.module.css';

type FormData = CreateBeneficiaryPayload;

export default function BeneficiaryNewPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { register, handleSubmit, watch } = useForm<FormData>({
    defaultValues: { name: '', country: '', currency: '', customerId: '', bankName: '', accountNumber: '', routingNumber: '', swiftBic: '', iban: '', nationalId: '', phone: '', address: '' },
  });
  const country = watch('country');

  const { data: customersData } = useQuery({
    queryKey: ['core', 'customers', 'list'],
    queryFn: () => getCustomers({ page: 1, pageSize: 100 }),
  });
  const customers = (customersData?.data ?? []) as (Customer & { customerId?: string })[];

  const createMutation = useMutation({
    mutationFn: (payload: FormData) => createBeneficiary(payload),
    onSuccess: (data) => navigate(`/core/beneficiaries/${data.beneficiaryId}`, { replace: true }),
  });

  return (
    <PermissionGuard permission={PERMISSIONS.CORE_BENEFICIARIES_CREATE}>
      <div className={styles.page}>
        <h1>{t('beneficiaries.newBeneficiary')}</h1>
        <form onSubmit={handleSubmit((data) => createMutation.mutate(data))} className={styles.form}>
          <div className={styles.grid}>
            <label>{t('beneficiaries.customerId')} *</label>
            <select {...register('customerId', { required: true })} required>
              <option value="">—</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>{(c as { customerId?: string }).customerId ?? c.id} – {c.name}</option>
              ))}
            </select>
            <label>{t('beneficiaries.colName')} *</label>
            <input {...register('name', { required: true })} required />
            <label>{t('beneficiaries.colCountry')} *</label>
            <select {...register('country', { required: true })} required>
              <option value="">—</option>
              <option value="TH">TH (Thailand)</option>
              <option value="IN">IN (India)</option>
              <option value="CN">CN (China)</option>
            </select>
            <label>{t('beneficiaries.colCurrency')} *</label>
            <select {...register('currency', { required: true })} required>
              <option value="">—</option>
              <option value="THB">THB</option>
              <option value="INR">INR</option>
              <option value="CNY">CNY</option>
            </select>
            <label>{t('beneficiaries.colBankName')}</label>
            <input {...register('bankName')} />
            <label>{t('beneficiaries.accountNumber')}</label>
            <input {...register('accountNumber')} />
            <label>{t('beneficiaries.routingNumber')}</label>
            <input {...register('routingNumber')} placeholder={country === 'IN' ? t('beneficiaries.ifscPlaceholder') : undefined} />
            <label>{t('beneficiaries.swiftBic')}</label>
            <input {...register('swiftBic')} />
            <label>{t('beneficiaries.iban')}</label>
            <input {...register('iban')} />
            <label>{t('beneficiaries.phone')}</label>
            <input {...register('phone')} />
            <label>{t('beneficiaries.address')}</label>
            <input {...register('address')} />
          </div>
          <div className={styles.actions}>
            <Button type="button" variant="outline" onClick={() => navigate('/core/beneficiaries')}>{t('common.cancel')}</Button>
            <Button type="submit" disabled={createMutation.isPending}>{createMutation.isPending ? t('common.loading') : t('common.save')}</Button>
          </div>
        </form>
      </div>
    </PermissionGuard>
  );
}
