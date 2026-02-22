import { useTranslation } from 'react-i18next';

export default function CorePaymentsList() {
  const { t } = useTranslation();
  return (
    <div>
      <h1>{t('nav.corePayments')}</h1>
      <p>{t('common.emptyState')}</p>
    </div>
  );
}
