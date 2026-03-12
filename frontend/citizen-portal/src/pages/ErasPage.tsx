import { useState } from 'react';
import { useTranslation } from 'react-i18next';

const HERO_BG =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuCp8MXjIVQJyN9niwDme6P5DjF6p-hHiGNFFp8eBn7yXpLVGtjFtqCmCixAKRemb25FikqtPnrotL-uJixRi6irBGyBi5t-W18gcxTMrm9UTzvDIF4XjE1ycAYaXMlVJ7Wl989wCgQrJJM5IHYP4QktvLSQKXwqNob3Z30j5N2wKz1RPQN7jYUyJEy8v4sKLLi5nWLjB74mNKE36pbUxrb4f1_x8VUg3jK53Xq2KjlBvwAPu5MzVPzapYmGx_QEdERl1Zi1SK1wK8Zj';

interface EraData {
  id: string;
  icon: string;
  titleKey: string;
  period: string;
  descKey: string;
  rulersLabel: string;
  rulersKey: string;
  monumentsLabel: string;
  monumentsKey: string;
  image: string;
}

const ERAS: EraData[] = [
  {
    id: 'tomar',
    icon: 'history_edu',
    titleKey: 'eras.tomar',
    period: '736 – 1192 AD',
    descKey: 'eras.tomar_desc',
    rulersLabel: 'eras.key_rulers',
    rulersKey: 'eras.tomar_rulers',
    monumentsLabel: 'eras.monuments',
    monumentsKey: 'eras.tomar_monuments',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuBllnNWGlrLFgSqL25m7QHax_P7I6ZRlmm7NihWPiie1Oy-H7M3bWDln3UUrBYmisYmlOX3YhyJ9GZwmEqICPPXmKEoGj5hh7M_-wLgM_kAFnddH2V-sV6Pilrk7PxYBi5eoOJoo6EU6ThwTi41RfzEFIxJdo_608G9W24eS_130EyaJXdDnMjJ2OQ-Fx-BiA88VsSnlHke-ZImrtNQOH6ecBMM9rNfmLGRkISjZxWu_R_ORQjaughS27IGbvF5F-3Yr1w_BVU-LVWD',
  },
  {
    id: 'sultanate',
    icon: 'swords',
    titleKey: 'eras.sultanate',
    period: '1206 – 1526 AD',
    descKey: 'eras.sultanate_desc',
    rulersLabel: 'eras.key_rulers',
    rulersKey: 'eras.sultanate_rulers',
    monumentsLabel: 'eras.monuments',
    monumentsKey: 'eras.sultanate_monuments',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuC3thlUQPK3sOKNPwQwxHc10d7BVORa_-dWY6W5KsUSajFNeA1bUnMkkw3K1bTfNg1JWdkI3L-36Q_epHPAigOfDNbbC8D8lDq89rxmf8brv_FpJRz6dvGh6Nix_XsM4bHnyGFDEMPCfXBihC_Zou8hW6DHzBsYbS5kiNYTrfZukqj70gNhpRIyAy7LFt6uHgodtz7mnlx2nwdEp2p4jHgw8YxE_cuneWkZRgd6JNbIlbaL1qBYG4GImDRijBjh66KgbsiTzfZoDbum',
  },
  {
    id: 'mughal',
    icon: 'star',
    titleKey: 'eras.mughal',
    period: '1526 – 1857 AD',
    descKey: 'eras.mughal_desc',
    rulersLabel: 'eras.key_rulers',
    rulersKey: 'eras.mughal_rulers',
    monumentsLabel: 'eras.monuments',
    monumentsKey: 'eras.mughal_monuments',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuB-vNzHxyv-R3WW_7mxkuU1UDgMXDrfInm6zEC1J92XS5WByvPgNU_p_7GalLO9DndTRhtiPxqIkBnXCVqrIKzzLJIOsZTE6H-ze-TGGKs5bP8pn_ctjdpn9IXdiMU9PbUhWuaiRJVGGW6U0wmqyDeGE5G71DeAh7N8x1MfPTq39rhYLHhnziET_TIiZzSrZ65JAArlLVkaml7UZKKEH2jAefioOrqPwtTK439WhXXia3xjpH4c4ejdE0i6oYn7kIbEhfBFsbI26RlC',
  },
  {
    id: 'british',
    icon: 'account_balance',
    titleKey: 'eras.british',
    period: '1858 – 1947 AD',
    descKey: 'eras.british_desc',
    rulersLabel: 'eras.key_figures',
    rulersKey: 'eras.british_figures',
    monumentsLabel: 'eras.monuments',
    monumentsKey: 'eras.british_monuments',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuCUSNz1nrCGTY_mTQhqUdvI2zi0_WmQ2csXEBX2WVkTL77gsRZol3Gm2f9zTd6hjo5Q8tGfdaLhAw06AciuP9w1Mi0HEmqiwmFl0YQ9RY2qSu4QpZH_KD6ylSfSV79RcrgmSLDMsWSfh93gza3T1kdYsilLcrhz6sLcgndePg5Fkf1TZnFmm-kY67QFe3JmTOcGPh-PdaWELqvcN-LCm2bm2a5zyijmowNyEguumNMjXflkctEzYTbuMwSw68-JEPbENKUQq6rk72Kv',
  },
  {
    id: 'modern',
    icon: 'apartment',
    titleKey: 'eras.modern',
    period: '1947 – Present',
    descKey: 'eras.modern_desc',
    rulersLabel: 'eras.significance',
    rulersKey: 'eras.modern_significance',
    monumentsLabel: 'eras.modern_icons',
    monumentsKey: 'eras.modern_icons_value',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuCvG4BS0Er2ljkjy6A0k5tZch4EJgruKT8Ne3-t3l5vIFEpjnnsgI33-YtbbaycmK27ZxGfhkTPzk7a2zkWxEIbr6a1y4lUzzRYbeEe8PwjEPKi0frR2NRUM66Lxv83pWs82RfelwK-yi96TXxZExgodlwWfV8yqmhQx8gpEbwT00ilw-aKVUg4AAg0B-63a9Wke-z3GIMPtTBTYGvlHxytP0-4HLDclTjw_Zdm1el5CUW-Dfz6AeLh78uaCA0XfdqVAmRa0i4D-elE',
  },
];

const SIDEBAR_ICONS: Record<string, string> = {
  tomar: 'castle',
  sultanate: 'swords',
  mughal: 'temple_hindu',
  british: 'account_balance',
  modern: 'apartment',
};

export default function ErasPage() {
  const { t } = useTranslation();
  const [activeEra, setActiveEra] = useState('tomar');

  const scrollToEra = (id: string) => {
    setActiveEra(id);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <main className="flex-1">
      {/* Hero Banner */}
      <div
        className="relative w-full h-80 overflow-hidden bg-cover bg-center"
        style={{
          backgroundImage: `linear-gradient(to bottom, rgba(34,16,16,0.2), rgba(34,16,16,0.8)), url("${HERO_BG}")`,
        }}
      >
        <div className="absolute inset-0 flex flex-col justify-end px-4 md:px-40 pb-12">
          <nav className="flex mb-4 text-white/70 text-sm gap-2">
            <span>{t('nav.home')}</span> <span>/</span>{' '}
            <span className="text-white font-semibold">{t('eras.page_title')}</span>
          </nav>
          <h1 className="text-white text-4xl md:text-6xl font-black tracking-tight leading-tight">
            {t('eras.hero_title')}
          </h1>
          <p className="text-white/80 mt-4 max-w-xl text-lg">{t('eras.hero_subtitle')}</p>
        </div>
      </div>

      {/* Content Area */}
      <div className="px-4 md:px-40 py-12 flex flex-col lg:flex-row gap-12">
        {/* Sidebar Navigation */}
        <aside className="w-full lg:w-64 flex-shrink-0">
          <div className="sticky top-24 space-y-2">
            <h3 className="text-primary font-bold uppercase tracking-widest text-xs mb-4">{t('eras.chronology')}</h3>
            {ERAS.map((era) => (
              <button
                key={era.id}
                onClick={() => scrollToEra(era.id)}
                className={`flex items-center gap-3 p-3 rounded-lg w-full text-left transition-colors ${
                  activeEra === era.id
                    ? 'bg-primary text-white font-medium shadow-lg shadow-primary/20'
                    : 'hover:bg-primary/10 text-slate-700'
                }`}
              >
                <span className="material-symbols-outlined">{SIDEBAR_ICONS[era.id]}</span>
                {t(era.titleKey)}
              </button>
            ))}
          </div>
        </aside>

        {/* Main Timeline */}
        <div className="flex-1 space-y-16 relative">
          {/* Connecting Line */}
          <div className="absolute left-0 lg:left-[-2rem] top-0 bottom-0 w-px bg-slate-200 hidden lg:block" />

          {ERAS.map((era) => (
            <section key={era.id} id={era.id} className="relative scroll-mt-24">
              {/* Timeline dot */}
              <div className="absolute left-[-2.35rem] top-8 w-3 h-3 rounded-full bg-primary border-4 border-background-light z-10 hidden lg:block" />

              <div className="bg-white rounded-xl overflow-hidden border border-slate-200 shadow-sm transition-transform hover:scale-[1.01]">
                <div className="grid md:grid-cols-5 h-full">
                  {/* Image */}
                  <div className="md:col-span-2 relative h-48 md:h-auto min-h-[200px]">
                    <img
                      alt={t(era.titleKey)}
                      className="w-full h-full object-cover"
                      src={era.image}
                    />
                    <div className="absolute top-4 left-4 bg-primary text-white text-xs font-bold px-2 py-1 rounded">
                      {era.period}
                    </div>
                  </div>

                  {/* Content */}
                  <div className="md:col-span-3 p-6 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <span className="material-symbols-outlined text-primary">{era.icon}</span>
                        <h3 className="text-2xl font-bold">{t(era.titleKey)}</h3>
                      </div>
                      <p className="text-slate-600 mb-4">{t(era.descKey)}</p>
                      <div className="grid grid-cols-2 gap-4 text-sm mb-6">
                        <div>
                          <span className="block text-slate-400 uppercase text-[10px] font-bold tracking-wider">
                            {t(era.rulersLabel)}
                          </span>
                          <span className="font-semibold">{t(era.rulersKey)}</span>
                        </div>
                        <div>
                          <span className="block text-slate-400 uppercase text-[10px] font-bold tracking-wider">
                            {t(era.monumentsLabel)}
                          </span>
                          <span className="font-semibold">{t(era.monumentsKey)}</span>
                        </div>
                      </div>
                    </div>
                    <button className="w-fit px-6 py-2 bg-primary/10 text-primary font-bold rounded-lg hover:bg-primary hover:text-white transition-all text-sm">
                      {t('eras.learn_more')}
                    </button>
                  </div>
                </div>
              </div>
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}
