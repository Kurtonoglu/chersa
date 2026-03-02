import { useTranslation } from 'react-i18next';

export default function LanguageSwitcher() {
  const { i18n } = useTranslation();

  const toggle = () => {
    const next = i18n.language === 'bs' ? 'en' : 'bs';
    i18n.changeLanguage(next);
    localStorage.setItem('lang', next);
  };

  return (
    <button
      onClick={toggle}
      className="text-sm font-medium text-stone-400 hover:text-stone-700 transition-colors px-2 py-1 rounded border border-stone-200 hover:border-stone-400"
    >
      {i18n.language === 'bs' ? 'EN' : 'BS'}
    </button>
  );
}
