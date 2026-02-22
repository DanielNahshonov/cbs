import { useTranslation } from 'react-i18next';

export default function CoreDashboard() {
  const { t } = useTranslation();
  return (
    <div>
      <h1>{t('nav.coreDashboard')}</h1>
      <p>{t('dashboard.title')}</p>
    </div>
  );
}
