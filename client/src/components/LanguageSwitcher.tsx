import { PlatformLanguage } from '../types';
import { useTranslation } from '../i18n';

interface Props {
  onToggle?: (language: PlatformLanguage) => void;
}

/**
 * Compact toggle that lets agents swap between Arabic and English instantly.
 */
const LanguageSwitcher = ({ onToggle }: Props) => {
  const { language, setLanguage, t } = useTranslation();

  const handleSwitch = (next: PlatformLanguage) => {
    setLanguage(next);
    onToggle?.(next);
  };

  return (
    <div className="language-switcher" role="group" aria-label="language-selector">
      <button
        type="button"
        className={language === 'ar' ? 'active' : ''}
        onClick={() => handleSwitch('ar')}
      >
        {t('language.ar')}
      </button>
      <button
        type="button"
        className={language === 'en' ? 'active' : ''}
        onClick={() => handleSwitch('en')}
      >
        {t('language.en')}
      </button>
    </div>
  );
};

export default LanguageSwitcher;
