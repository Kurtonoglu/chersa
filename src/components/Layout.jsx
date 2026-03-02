import { Link, Outlet, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import LanguageSwitcher from './LanguageSwitcher';

export default function Layout() {
  const { t } = useTranslation();
  const location = useLocation();

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-stone-200 bg-white sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link to="/" className="font-semibold text-lg tracking-tight">
            {t('app_title')}
          </Link>
          <div className="flex items-center gap-3">
            <LanguageSwitcher />
            {location.pathname !== '/admin' && (
              <Link
                to="/admin"
                className="text-sm text-stone-400 hover:text-stone-700 transition-colors"
              >
                {t('nav_admin')}
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-2xl mx-auto w-full px-4 py-8">
        <Outlet />
      </main>
    </div>
  );
}
