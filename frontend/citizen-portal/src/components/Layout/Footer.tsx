import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export default function Footer() {
  const { t } = useTranslation();

  return (
    <footer className="px-4 md:px-10 lg:px-40 py-12 border-t border-primary/10 bg-background-light">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
        {/* Brand */}
        <div>
          <div className="flex items-center gap-2 text-primary mb-4">
            <span className="material-symbols-outlined">account_balance</span>
            <p className="font-bold text-lg">{t('app.name')} - {t('app.city')}</p>
          </div>
          <p className="text-slate-500 text-sm leading-relaxed">
            {t('footer.description')}
          </p>
        </div>

        {/* Quick Links */}
        <div>
          <h4 className="text-lg font-bold mb-4">{t('footer.quick_links')}</h4>
          <ul className="space-y-3 text-slate-500 text-sm">
            <li><Link to="/eras" className="hover:text-primary transition-colors no-underline">{t('footer.eras')}</Link></li>
            <li><Link to="/dashboard" className="hover:text-primary transition-colors no-underline">{t('footer.dashboard')}</Link></li>
            <li><Link to="/timeline" className="hover:text-primary transition-colors no-underline">{t('footer.timeline')}</Link></li>
            <li><a href="#" className="hover:text-primary transition-colors no-underline">{t('footer.api')}</a></li>
          </ul>
        </div>

        {/* Info */}
        <div>
          <h4 className="text-lg font-bold mb-4">{t('footer.resources')}</h4>
          <ul className="space-y-3 text-slate-500 text-sm">
            <li><a href="#" className="hover:text-primary transition-colors no-underline">{t('footer.data_privacy')}</a></li>
            <li><a href="#" className="hover:text-primary transition-colors no-underline">{t('footer.documentation')}</a></li>
            <li><a href="#" className="hover:text-primary transition-colors no-underline">{t('footer.contact')}</a></li>
            <li><a href="https://github.com" target="_blank" rel="noopener noreferrer" className="hover:text-primary transition-colors no-underline">{t('footer.github')}</a></li>
          </ul>
        </div>
      </div>

      <div className="mt-10 pt-6 border-t border-primary/10 text-center text-xs text-slate-400">
        © {new Date().getFullYear()} {t('footer.copyright')}
      </div>
    </footer>
  );
}
