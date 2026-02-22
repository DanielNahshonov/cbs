import { useTranslation } from 'react-i18next';

interface PlaceholderPageProps {
  titleKey: string;
}

export default function PlaceholderPage({ titleKey }: PlaceholderPageProps) {
  const { t } = useTranslation();
  return (
    <div>
      <h1>{t(titleKey)}</h1>
      <p>{t('common.emptyState')}</p>
    </div>
  );
}
