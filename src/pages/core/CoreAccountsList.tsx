import { useTranslation } from 'react-i18next';

export default function CoreAccountsList() {
  const { t } = useTranslation();
  return (
    <div>
      <h1>{t('nav.coreAccounts')}</h1>
      <p>{t('common.emptyState')}</p>
    </div>
  );
}
