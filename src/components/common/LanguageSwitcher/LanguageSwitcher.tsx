import { useTranslation } from 'react-i18next';
import styles from './LanguageSwitcher.module.css';

const LanguageSwitcher: React.FC = () => {
  const { i18n } = useTranslation();

  const changeLanguage = (lng: string) => {
    i18n.changeLanguage(lng);
  };

  return (
    <div className={styles.languageSwitcher}>
      <button
        onClick={() => changeLanguage('en')}
        className={`${styles.langButton} ${i18n.language === 'en' ? styles.active : ''}`}
      >
        EN
      </button>
      <button
        onClick={() => changeLanguage('he')}
        className={`${styles.langButton} ${i18n.language === 'he' ? styles.active : ''}`}
      >
        עברית
      </button>
    </div>
  );
};

export default LanguageSwitcher;
