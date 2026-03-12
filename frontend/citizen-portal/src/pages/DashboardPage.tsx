import { useState } from 'react';
import { useTranslation } from 'react-i18next';

const MAP_IMAGE =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuD9Z3UPzaZYLYJUnEf8h2_cdqZWHds_RGnYl5geW5YzqnIQD_qlbbkCTc6uGgaufCrMQeNo0wryosv6U9AQ5PiitdysfGSueo2vQ2ylA80XQtEXrukeWc0Bx2za9J2Jkd-DwjZF4e5jPnz0aSEF9GdHadAqVxmIPAa5ysC4LGkbKEE9u9h24aG9LE99YMtnnodjGULEfi_SXhkjKicMEeCv-uOgLlw2aUsgAhZmP4RMlLFdCtJs-laG5U150vviu4oaaKOwZCW_pEvh';

interface StatCardProps {
  label: string;
  value: string;
  icon: string;
  change?: string;
  changeType?: 'positive' | 'negative' | 'neutral';
}

function StatCard({ label, value, icon, change, changeType = 'neutral' }: StatCardProps) {
  const changeColor = changeType === 'positive' ? 'text-green-600' : changeType === 'negative' ? 'text-amber-600' : 'text-slate-400';
  const changeIcon = changeType === 'positive' ? 'trending_up' : changeType === 'negative' ? 'warning' : '';

  return (
    <div className="bg-white p-6 rounded-xl border border-primary/10 shadow-sm">
      <div className="flex justify-between items-start mb-2">
        <p className="text-slate-500 text-sm font-medium">{label}</p>
        <span className="material-symbols-outlined text-primary bg-primary/10 rounded p-1">{icon}</span>
      </div>
      <p className="text-2xl font-bold text-slate-900">{value}</p>
      {change && (
        <div className={`mt-2 flex items-center gap-1 ${changeColor} text-xs font-bold`}>
          {changeIcon && <span className="material-symbols-outlined text-xs">{changeIcon}</span>}
          {change}
        </div>
      )}
    </div>
  );
}

interface DynastyRow {
  name: string;
  subtitle: string;
  period: string;
  contribution: string;
}

const DYNASTIES: DynastyRow[] = [
  { name: 'Tomars', subtitle: 'Rajput', period: '736 – 1160', contribution: 'Founded Dhillika, Lal Kot fort.' },
  { name: 'Chauhans', subtitle: 'Rajput', period: '1160 – 1192', contribution: 'Qila Rai Pithora expansion.' },
  { name: 'Mamluk', subtitle: 'Slave Dynasty', period: '1206 – 1290', contribution: 'Qutub Minar, Quwwat-ul-Islam.' },
  { name: 'Khalji', subtitle: 'Delhi Sultanate', period: '1290 – 1320', contribution: 'Siri Fort, Alai Darwaza.' },
  { name: 'Tughlaq', subtitle: 'Delhi Sultanate', period: '1320 – 1414', contribution: 'Tughlaqabad, Jahanpanah, Firozabad.' },
  { name: 'Mughals', subtitle: 'Imperial Era', period: '1526 – 1857', contribution: 'Red Fort, Humayun\'s Tomb, Jama Masjid.' },
];

interface DemographicBar {
  label: string;
  percentage: number;
}

const DEMOGRAPHICS: DemographicBar[] = [
  { label: 'North Delhi', percentage: 22 },
  { label: 'South Delhi', percentage: 28 },
  { label: 'Central Delhi', percentage: 15 },
  { label: 'East Delhi', percentage: 18 },
  { label: 'West Delhi', percentage: 17 },
];

type SidebarTab = 'overview' | 'eras' | 'geo' | 'demographics' | 'api';

export default function DashboardPage() {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<SidebarTab>('overview');

  const sidebarItems: { id: SidebarTab; icon: string; labelKey: string }[] = [
    { id: 'overview', icon: 'dashboard', labelKey: 'dashboard.overview' },
    { id: 'eras', icon: 'history_edu', labelKey: 'dashboard.historical_eras' },
    { id: 'geo', icon: 'map', labelKey: 'dashboard.geographic_data' },
    { id: 'demographics', icon: 'groups', labelKey: 'dashboard.demographics' },
    { id: 'api', icon: 'api', labelKey: 'dashboard.api_docs' },
  ];

  return (
    <div className="flex flex-1 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 border-r border-primary/10 bg-white p-4 hidden lg:flex flex-col justify-between">
        <div className="flex flex-col gap-2">
          {sidebarItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex items-center gap-3 px-3 py-3 rounded-lg transition-colors text-left w-full ${
                activeTab === item.id
                  ? 'bg-primary/10 text-primary'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <span className="material-symbols-outlined">{item.icon}</span>
              <p className={`text-sm ${activeTab === item.id ? 'font-bold' : 'font-medium'}`}>
                {t(item.labelKey)}
              </p>
            </button>
          ))}
        </div>
        <div className="p-4 bg-primary/5 rounded-xl">
          <p className="text-xs font-bold text-primary uppercase tracking-widest mb-1">{t('dashboard.status')}</p>
          <p className="text-sm text-slate-600 leading-tight">
            {t('dashboard.admin_server')}: <span className="text-green-600 font-bold">{t('dashboard.online')}</span>
          </p>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-6 space-y-6">
        {/* Title */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">{t('dashboard.title')}</h1>
            <p className="text-slate-500 mt-1">{t('dashboard.subtitle')}</p>
          </div>
          <div className="flex gap-2">
            <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-white font-bold text-sm shadow-lg shadow-primary/20">
              <span className="material-symbols-outlined text-sm">download</span> {t('dashboard.export_pdf')}
            </button>
            <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white border border-primary/20 text-slate-700 font-bold text-sm">
              <span className="material-symbols-outlined text-sm">filter_alt</span> {t('dashboard.filter')}
            </button>
          </div>
        </div>

        {/* Statistics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            label={t('dashboard.population')}
            value="32.9 Million"
            icon="person"
            change="+1.2% from 2023"
            changeType="positive"
          />
          <StatCard
            label={t('dashboard.area')}
            value="1,484 km²"
            icon="square_foot"
            change="CONSTANT REGION"
          />
          <StatCard
            label={t('dashboard.monuments')}
            value="174+ Sites"
            icon="account_balance"
            change="+ 2 newly listed"
            changeType="positive"
          />
          <StatCard
            label={t('dashboard.aqi')}
            value="152 (Moderate)"
            icon="air"
            change="+15% from last month"
            changeType="negative"
          />
        </div>

        {/* Map and Dynasties */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Map */}
          <div className="xl:col-span-2 bg-white rounded-xl border border-primary/10 overflow-hidden min-h-[500px] flex flex-col">
            <div className="p-4 border-b border-primary/10 flex items-center justify-between">
              <h3 className="font-bold flex items-center gap-2">
                <span className="material-symbols-outlined text-primary">public</span>
                {t('dashboard.geospatial_title')}
              </h3>
              <div className="flex gap-1">
                <button className="p-2 bg-slate-100 rounded-lg hover:bg-primary/20 transition-colors">
                  <span className="material-symbols-outlined text-sm">layers</span>
                </button>
                <button className="p-2 bg-slate-100 rounded-lg hover:bg-primary/20 transition-colors">
                  <span className="material-symbols-outlined text-sm">zoom_in</span>
                </button>
              </div>
            </div>
            <div
              className="flex-1 bg-cover bg-center relative min-h-[400px]"
              style={{ backgroundImage: `url("${MAP_IMAGE}")` }}
            >
              <div className="absolute inset-0 bg-primary/5 pointer-events-none" />
              <div className="absolute bottom-4 right-4 bg-white p-3 rounded-lg border border-primary/20 shadow-xl flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-primary" />
                  <span className="text-xs font-bold">{t('dashboard.modern_districts')}</span>
                </div>
                <div className="flex items-center gap-2 opacity-60">
                  <div className="w-3 h-3 rounded-full bg-amber-600" />
                  <span className="text-xs font-bold">{t('dashboard.medieval_cities')}</span>
                </div>
                <div className="flex items-center gap-2 opacity-40">
                  <div className="w-3 h-3 rounded-full bg-slate-500" />
                  <span className="text-xs font-bold">{t('dashboard.ancient_sites')}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Dynasty Table */}
          <div className="bg-white rounded-xl border border-primary/10 flex flex-col shadow-sm">
            <div className="p-4 border-b border-primary/10">
              <h3 className="font-bold flex items-center gap-2">
                <span className="material-symbols-outlined text-primary">auto_stories</span>
                {t('dashboard.dynasties_title')}
              </h3>
            </div>
            <div className="overflow-y-auto max-h-[440px]">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="text-xs uppercase text-slate-500 font-bold bg-slate-50">
                    <th className="px-4 py-3">{t('dashboard.dynasty')}</th>
                    <th className="px-4 py-3">{t('dashboard.period')}</th>
                    <th className="px-4 py-3">{t('dashboard.contribution')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-primary/5">
                  {DYNASTIES.map((d) => (
                    <tr key={d.name} className="hover:bg-primary/5 transition-colors">
                      <td className="px-4 py-3">
                        <p className="font-bold text-sm">{d.name}</p>
                        <span className="text-[10px] text-slate-400">{d.subtitle}</span>
                      </td>
                      <td className="px-4 py-3 text-xs font-medium">{d.period}</td>
                      <td className="px-4 py-3 text-xs text-slate-500">{d.contribution}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-auto p-4 border-t border-primary/10">
              <button className="w-full text-center text-xs font-bold text-primary hover:underline">
                {t('dashboard.view_all')}
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Demographics */}
          <div className="bg-white p-6 rounded-xl border border-primary/10">
            <h3 className="font-bold mb-4 flex items-center gap-2">
              <span className="material-symbols-outlined text-primary">monitoring</span>
              {t('dashboard.demographics_title')}
            </h3>
            <div className="space-y-4">
              {DEMOGRAPHICS.map((d) => (
                <div key={d.label}>
                  <div className="flex justify-between text-xs font-bold mb-1">
                    <span>{d.label}</span>
                    <span>{d.percentage}%</span>
                  </div>
                  <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                    <div className="bg-primary h-full rounded-full" style={{ width: `${d.percentage}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Archives CTA */}
          <div className="bg-gradient-to-br from-primary to-red-900 p-6 rounded-xl text-white">
            <h3 className="font-bold mb-2 flex items-center gap-2">
              <span className="material-symbols-outlined">description</span>
              {t('dashboard.archives_title')}
            </h3>
            <p className="text-white/80 text-sm mb-4">{t('dashboard.archives_desc')}</p>
            <button className="bg-white text-primary px-4 py-2 rounded-lg font-bold text-sm hover:bg-slate-100 transition-colors">
              {t('dashboard.access_library')}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
