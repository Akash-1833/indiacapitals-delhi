import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const HERO_IMAGE =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuCEz37g6TT3gxJITh-4JSmFAGGcG9UiZSYjJl_GV6vojXG9DVzTtW22wZPsIeV-HHKi8J8pX6rtPgnGVWxP1a-DUiRidOHT2k6Jdm3r4OblBbp7KJDrVWoFjx3QH2i9zpNh5byYlFOlclI-XC8sEXqGRoWEm53H8RotoghsRGX7xWRrkQ8Zem_bcZSBEx4xTPDAreOyApDPD0yfXPh-9z-sbdizbmLBoRvFkBPG_GqSGJTqFRQoXmTvlDs5nDG7QGny2jVabUNUNIth';

interface FeatureCardProps {
  icon: string;
  title: string;
  description: string;
}

function FeatureCard({ icon, title, description }: FeatureCardProps) {
  return (
    <div className="group p-6 rounded-xl bg-white border border-primary/5 hover:border-primary/30 transition-all hover:shadow-xl hover:shadow-primary/5">
      <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary mb-4 group-hover:bg-primary group-hover:text-white transition-colors">
        <span className="material-symbols-outlined">{icon}</span>
      </div>
      <h3 className="text-lg font-bold mb-2">{title}</h3>
      <p className="text-slate-500 text-sm leading-relaxed">{description}</p>
    </div>
  );
}

interface TimelineEraProps {
  icon: string;
  period: string;
  title: string;
  description: string;
  isActive?: boolean;
}

function TimelineEra({ icon, period, title, description, isActive }: TimelineEraProps) {
  return (
    <div className="relative flex flex-col items-center lg:items-start group">
      <div
        className={`z-10 w-12 h-12 rounded-full flex items-center justify-center mb-4 transition-colors ${
          isActive
            ? 'bg-primary shadow-lg shadow-primary/40'
            : 'bg-white border-4 border-primary/20 group-hover:border-primary'
        }`}
      >
        <span className={`material-symbols-outlined ${isActive ? 'text-white' : 'text-primary'}`}>{icon}</span>
      </div>
      <div className="text-center lg:text-left">
        <span className="text-primary font-bold text-xs">{period}</span>
        <h4 className="font-black text-lg">{title}</h4>
        <p className="text-slate-500 text-sm mt-1">{description}</p>
      </div>
    </div>
  );
}

export default function HomePage() {
  const { t } = useTranslation();

  const features = [
    { icon: 'history_toggle_off', titleKey: 'home.feature_timelines', descKey: 'home.feature_timelines_desc' },
    { icon: 'public', titleKey: 'home.feature_geo', descKey: 'home.feature_geo_desc' },
    { icon: 'account_tree', titleKey: 'home.feature_admin', descKey: 'home.feature_admin_desc' },
    { icon: 'apartment', titleKey: 'home.feature_urban', descKey: 'home.feature_urban_desc' },
  ];

  const eras = [
    { icon: 'fort', period: '8th - 12th Century', titleKey: 'eras.tomar', descKey: 'eras.tomar_short' },
    { icon: 'mosque', period: '13th - 16th Century', titleKey: 'eras.sultanate', descKey: 'eras.sultanate_short' },
    { icon: 'castle', period: '16th - 19th Century', titleKey: 'eras.mughal', descKey: 'eras.mughal_short' },
    { icon: 'domain', period: '1911 - 1947', titleKey: 'eras.british', descKey: 'eras.british_short' },
    { icon: 'flag', period: '1947 - Present', titleKey: 'eras.modern', descKey: 'eras.modern_short', isActive: true },
  ];

  return (
    <main className="flex-grow">
      {/* Hero Section */}
      <section className="relative w-full px-4 md:px-10 lg:px-40 py-10">
        <div className="relative overflow-hidden rounded-xl aspect-[21/9] flex items-center justify-center bg-slate-900">
          <div className="absolute inset-0 z-0">
            <div className="absolute inset-0 bg-gradient-to-t from-[#221010] via-[#221010]/40 to-transparent z-10" />
            <img
              alt={t('home.hero_alt')}
              className="w-full h-full object-cover opacity-80"
              src={HERO_IMAGE}
            />
          </div>
          <div className="relative z-20 text-center px-6 max-w-3xl">
            <span className="bg-primary/20 text-primary px-4 py-1 rounded-full text-xs font-bold uppercase tracking-widest mb-4 inline-block backdrop-blur-sm border border-primary/30">
              {t('home.badge')}
            </span>
            <h1 className="text-white text-4xl md:text-6xl font-black leading-tight tracking-tight mb-4">
              {t('home.hero_title')}
            </h1>
            <p className="text-slate-200 text-base md:text-xl font-normal leading-relaxed mb-8">
              {t('home.hero_subtitle')}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/dashboard"
                className="bg-primary hover:bg-primary/90 text-white h-12 px-8 rounded-lg font-bold flex items-center justify-center gap-2 transition-transform active:scale-95 no-underline"
              >
                <span className="material-symbols-outlined">map</span>
                {t('home.cta_explore')}
              </Link>
              <a
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-white/10 hover:bg-white/20 text-white backdrop-blur-md border border-white/30 h-12 px-8 rounded-lg font-bold flex items-center justify-center gap-2 transition-transform active:scale-95 no-underline"
              >
                <span className="material-symbols-outlined">code</span>
                {t('home.cta_opensource')}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="px-4 md:px-10 lg:px-40 py-20">
        <div className="mb-12">
          <h2 className="text-slate-900 text-3xl md:text-4xl font-black mb-4">{t('home.arch_title')}</h2>
          <p className="text-slate-600 max-w-2xl text-lg">{t('home.arch_subtitle')}</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((f) => (
            <FeatureCard key={f.icon} icon={f.icon} title={t(f.titleKey)} description={t(f.descKey)} />
          ))}
        </div>
      </section>

      {/* Timeline Section */}
      <section className="px-4 md:px-10 lg:px-40 py-20 bg-primary/5 border-y border-primary/10">
        <div className="text-center mb-16">
          <h2 className="text-2xl md:text-3xl font-black mb-2">{t('home.timeline_title')}</h2>
          <p className="text-slate-500 uppercase tracking-widest text-xs font-bold">{t('home.timeline_subtitle')}</p>
        </div>
        <div className="relative">
          {/* Progress Line */}
          <div className="absolute top-1/2 left-0 w-full h-1 bg-primary/10 -translate-y-1/2 hidden lg:block" />
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-8">
            {eras.map((era) => (
              <TimelineEra
                key={era.icon}
                icon={era.icon}
                period={era.period}
                title={t(era.titleKey)}
                description={t(era.descKey)}
                isActive={era.isActive}
              />
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="px-4 md:px-10 lg:px-40 py-24 text-center">
        <div className="bg-[#221010] text-white rounded-2xl p-12 lg:p-20 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary/20 rounded-full blur-3xl -mr-32 -mt-32" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl -ml-32 -mb-32" />
          <div className="relative z-10 max-w-2xl mx-auto">
            <h2 className="text-3xl md:text-5xl font-black mb-6">{t('home.cta_title')}</h2>
            <p className="text-slate-400 text-lg mb-10 leading-relaxed">{t('home.cta_subtitle')}</p>
            <div className="flex flex-wrap gap-4 justify-center">
              <Link
                to="/eras"
                className="bg-primary hover:bg-primary/90 text-white px-10 py-4 rounded-xl font-bold transition-all transform hover:scale-105 no-underline"
              >
                {t('home.start_exploring')}
              </Link>
              <a
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-transparent border border-white/20 hover:bg-white/10 text-white px-10 py-4 rounded-xl font-bold transition-all transform hover:scale-105 no-underline"
              >
                {t('home.view_github')}
              </a>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
