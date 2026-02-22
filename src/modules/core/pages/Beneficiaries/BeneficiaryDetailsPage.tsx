import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { EntityHeader } from '../../../../shared/components/EntityHeader';
import { PermissionGuard } from '../../../../shared/components/PermissionGuard';
import Button from '../../../../components/common/Button/Button';
import Modal from '../../../../components/common/Modal/Modal';
import { PERMISSIONS } from '../../../../constants/permissions';
import { useAuth } from '../../../../contexts/AuthContext';
import { getBeneficiaryById, updateBeneficiary, deleteBeneficiary } from '../../api/beneficiariesApi';
import type { Beneficiary } from '../../../../types/entities';
import type { UpdateBeneficiaryPayload } from '../../api/beneficiariesApi';
import styles from './BeneficiaryDetailsPage.module.css';

type FormData = UpdateBeneficiaryPayload;

export default function BeneficiaryDetailsPage() {
  const { beneficiaryId } = useParams<{ beneficiaryId: string }>();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { hasPermission } = useAuth();
  const queryClient = useQueryClient();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const { data: beneficiary, isLoading, isError } = useQuery({
    queryKey: ['core', 'beneficiary', beneficiaryId],
    queryFn: () => getBeneficiaryById(beneficiaryId!),
    enabled: !!beneficiaryId && beneficiaryId !== 'new',
  });

  const updateMutation = useMutation({
    mutationFn: (payload: FormData) => updateBeneficiary(beneficiaryId!, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['core', 'beneficiary', beneficiaryId] }),
  });

  const deleteMutation = useMutation({
    mutationFn: () => deleteBeneficiary(beneficiaryId!),
    onSuccess: () => {
      navigate('/core/beneficiaries', { replace: true });
    },
  });

  if (!beneficiaryId) {
    navigate('/core/beneficiaries', { replace: true });
    return null;
  }

  if (beneficiaryId === 'new') {
    navigate('/core/beneficiaries', { replace: true });
    return null;
  }

  const content = (
    <div className={styles.page}>
      {isLoading && <div className={styles.skeleton} />}
      {isError && <div className={styles.error}>{t('beneficiaries.errorLoad')}</div>}
      {beneficiary && (
        <>
          <EntityHeader
            title={beneficiary.name}
            subtitle={`${t('beneficiaries.subtitleId')}: ${beneficiary.beneficiaryId} · ${t('beneficiaries.customerId')}: ${beneficiary.customerId}`}
            badges={[{ label: beneficiary.country }, { label: beneficiary.currency }]}
            actions={
              hasPermission(PERMISSIONS.CORE_BENEFICIARIES_DELETE) ? (
                <Button variant="danger" size="small" onClick={() => setShowDeleteConfirm(true)}>
                  {t('common.delete')}
                </Button>
              ) : undefined
            }
          />
          <BeneficiaryForm beneficiary={beneficiary} onSave={updateMutation.mutate} canEdit={hasPermission(PERMISSIONS.CORE_BENEFICIARIES_UPDATE)} isSaving={updateMutation.isPending} />
        </>
      )}
      {!isLoading && !beneficiary && !isError && <div className={styles.error}>{t('beneficiaries.notFound')}</div>}

      {showDeleteConfirm && (
        <Modal isOpen={showDeleteConfirm} onClose={() => setShowDeleteConfirm(false)} title={t('beneficiaries.confirmDelete')}>
          <p>{t('beneficiaries.confirmDeleteMessage')}</p>
          <div className={styles.modalActions}>
            <Button variant="outline" onClick={() => setShowDeleteConfirm(false)}>{t('common.cancel')}</Button>
            <Button variant="danger" onClick={() => { deleteMutation.mutate(); setShowDeleteConfirm(false); }} disabled={deleteMutation.isPending}>{t('common.delete')}</Button>
          </div>
        </Modal>
      )}
    </div>
  );

  return (
    <PermissionGuard permission={PERMISSIONS.CORE_BENEFICIARIES_READ}>
      {content}
    </PermissionGuard>
  );
}

function BeneficiaryForm({
  beneficiary,
  onSave,
  canEdit,
  isSaving,
}: {
  beneficiary: Beneficiary;
  onSave: (payload: FormData) => void;
  canEdit: boolean;
  isSaving: boolean;
}) {
  const { t } = useTranslation();
  const { register, handleSubmit } = useForm<FormData>({
    defaultValues: {
      name: beneficiary.name,
      country: beneficiary.country,
      currency: beneficiary.currency,
      bankName: beneficiary.bankName ?? '',
      swiftBic: beneficiary.swiftBic ?? '',
      iban: beneficiary.iban ?? '',
      accountNumber: beneficiary.accountNumber ?? '',
      routingNumber: beneficiary.routingNumber ?? '',
      nationalId: beneficiary.nationalId ?? '',
      phone: beneficiary.phone ?? '',
      address: beneficiary.address ?? '',
    },
  });

  return (
    <form onSubmit={handleSubmit(onSave)} className={styles.form}>
      <div className={styles.grid}>
        <label>{t('beneficiaries.colName')}</label>
        <input {...register('name')} readOnly={!canEdit} disabled={!canEdit} />
        <label>{t('beneficiaries.colCountry')}</label>
        <input {...register('country')} readOnly={!canEdit} disabled={!canEdit} />
        <label>{t('beneficiaries.colCurrency')}</label>
        <input {...register('currency')} readOnly={!canEdit} disabled={!canEdit} />
        <label>{t('beneficiaries.colBankName')}</label>
        <input {...register('bankName')} readOnly={!canEdit} disabled={!canEdit} />
        <label>{t('beneficiaries.swiftBic')}</label>
        <input {...register('swiftBic')} readOnly={!canEdit} disabled={!canEdit} />
        <label>{t('beneficiaries.iban')}</label>
        <input {...register('iban')} readOnly={!canEdit} disabled={!canEdit} />
        <label>{t('beneficiaries.accountNumber')}</label>
        <input {...register('accountNumber')} readOnly={!canEdit} disabled={!canEdit} />
        <label>{t('beneficiaries.routingNumber')}</label>
        <input {...register('routingNumber')} readOnly={!canEdit} disabled={!canEdit} />
        <label>{t('beneficiaries.phone')}</label>
        <input {...register('phone')} readOnly={!canEdit} disabled={!canEdit} />
        <label>{t('beneficiaries.address')}</label>
        <input {...register('address')} readOnly={!canEdit} disabled={!canEdit} />
      </div>
      {canEdit && (
        <Button type="submit" disabled={isSaving}>{isSaving ? t('common.loading') : t('common.save')}</Button>
      )}
    </form>
  );
}
