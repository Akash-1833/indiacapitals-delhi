import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export default function Header() {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { to: '/', label: t('nav.heritage') },
    { to: '/eras', label: t('nav.eras') },
    { to: '/dashboard', label: t('nav.dashboard') },
    { to: '/timeline', label: t('nav.timeline') },
  ];

  const toggleLang = () => {
    i18n.changeLanguage(i18n.language === 'en' ? 'hi' : 'en');
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-primary/10 bg-background-light/80 backdrop-blur-md px-4 md:px-10 lg:px-40 py-4">
      <div className="flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-8">
          <Link to="/" className="flex items-center gap-3 text-primary no-underline">
            <span className="material-symbols-outlined text-3xl font-bold">account_balance</span>
            <h2 className="text-slate-900 text-lg font-bold leading-tight tracking-tight">
              {t('app.name')} <span className="text-primary font-black">{t('app.city')}</span>
            </h2>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={`text-sm font-medium transition-colors no-underline ${
                  location.pathname === link.to
                    ? 'text-primary border-b-2 border-primary pb-1'
                    : 'text-slate-600 hover:text-primary'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        {/* Right side */}
        <div className="flex items-center gap-4">
          {/* Search */}
          <div className="hidden sm:flex items-center bg-primary/5 rounded-lg px-3 py-2 border border-primary/10">
            <span className="material-symbols-outlined text-primary text-xl">search</span>
            <input
              className="bg-transparent border-none focus:ring-0 text-sm w-32 lg:w-48 placeholder:text-slate-400 outline-none"
              placeholder={t('nav.search_placeholder')}
              type="text"
            />
          </div>

          {/* Language toggle */}
          <button
            onClick={toggleLang}
            className="text-sm font-bold px-3 py-2 rounded-lg bg-primary/5 hover:bg-primary/10 text-primary transition-colors"
            aria-label={t('nav.switch_language')}
          >
            {i18n.language === 'en' ? 'हिंदी' : 'EN'}
          </button>

          {/* CTA */}
          <Link
            to="/dashboard"
            className="hidden sm:block bg-primary hover:bg-primary/90 text-white px-6 py-2 rounded-lg font-bold text-sm transition-all shadow-lg shadow-primary/20 no-underline"
          >
            {t('nav.explore')}
          </Link>

          {/* Mobile menu toggle */}
          <button
            className="md:hidden p-2 text-slate-700"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
          >
            <span className="material-symbols-outlined">{mobileOpen ? 'close' : 'menu'}</span>
          </button>
        </div>
      </div>

      {/* Mobile Nav */}
      {mobileOpen && (
        <nav className="md:hidden mt-4 pb-2 flex flex-col gap-2 border-t border-primary/10 pt-4">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              onClick={() => setMobileOpen(false)}
              className={`text-sm font-medium px-3 py-2 rounded-lg no-underline ${
                location.pathname === link.to
                  ? 'bg-primary/10 text-primary'
                  : 'text-slate-600 hover:bg-primary/5'
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
