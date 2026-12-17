
import React, { useState } from 'react';
import {
  Activity,
  LayoutGrid,
  ListFilter,
  PlusCircle,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Languages,
} from 'lucide-react';

export default function Sidebar({
  activeTab,
  setActiveTab,
  onResetDemo,
  language = 'en',
  setLanguage = () => {},
}) {
  const [logoError, setLogoError] = useState(false);
  const isMarathi = language === 'mr';

  const navItems = [
    {
      id: 'dashboard',
      label: isMarathi ? 'पुणे आणि PCMC आढावा' : 'Pune & PCMC Overview',
      icon: LayoutGrid,
    },
    {
      id: 'incidents',
      label: isMarathi ? 'मालमत्ता नोंदणी' : 'Asset Registry',
      icon: ListFilter,
    },
    {
      id: 'report',
      label: isMarathi ? 'नागरिक तक्रार' : 'Citizen Report',
      icon: PlusCircle,
    },
    {
      id: 'ai',
      label: isMarathi ? 'RepairTrace AI सहाय्यक' : 'RepairTrace AI',
      icon: Sparkles,
    },
  ];

  const labels = {
    brand: isMarathi ? 'RepairTrace नियंत्रण केंद्र' : 'RepairTrace Command Center',
    reset: isMarathi ? 'मूळ नोंदी पुनर्संचयित करा' : 'Sync Baseline Registry',
    gis: isMarathi ? 'PMC आणि PCMC GIS सक्रिय' : 'PMC & PCMC GIS Active',
    language: isMarathi ? 'भाषा बदला: मराठी' : 'Change language: English',
  };

  return (
    <aside className="flex w-16 shrink-0 flex-col items-center justify-between border-r border-slate-800/80 bg-[#13161b] py-4 sm:w-20">
      <div className="flex flex-col items-center gap-6">
        <button
          onClick={() => setActiveTab('dashboard')}
          title={labels.brand}
          className="group relative flex h-11 w-11 items-center justify-center overflow-hidden rounded-xl border border-slate-700/80 bg-[#0e1526] shadow-lg shadow-amber-500/10 transition hover:scale-105 hover:border-amber-400/60"
        >
          {!logoError ? (
            <img
              src="/logo.png"
              alt="RepairTrace Logo"
              onError={() => setLogoError(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-amber-400 to-rose-500 text-slate-950">
              <Activity className="h-6 w-6 stroke-[2.5]" />
            </div>
          )}
          <span className="pointer-events-none absolute left-14 z-[1000] whitespace-nowrap rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs font-semibold text-slate-100 opacity-0 shadow-xl transition-opacity group-hover:opacity-100">
            {labels.brand}
          </span>
        </button>

        <nav className="flex flex-col items-center gap-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                title={item.label}
                aria-label={item.label}
                className={`group relative flex h-11 w-11 items-center justify-center rounded-xl transition-all ${
                  isActive
                    ? 'bg-slate-800 text-white shadow-inner ring-1 ring-slate-700'
                    : 'text-slate-500 hover:bg-slate-800/50 hover:text-slate-200'
                }`}
              >
                {isActive && (
                  <span className="absolute left-0 h-5 w-1 rounded-r-full bg-amber-400" />
                )}
                <Icon className="h-5 w-5" />
                <span className="pointer-events-none absolute left-14 z-[1000] whitespace-nowrap rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs font-medium text-slate-100 opacity-0 shadow-xl transition-opacity group-hover:opacity-100">
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="flex flex-col items-center gap-3">
        <button
          onClick={() => setLanguage(isMarathi ? 'en' : 'mr')}
          title={labels.language}
          aria-label={labels.language}
          className="group relative flex h-10 w-10 items-center justify-center rounded-xl border border-slate-800 text-sky-400 transition hover:bg-slate-800 hover:text-sky-300"
        >
          <Languages className="h-4 w-4" />
          <span className="pointer-events-none absolute left-14 z-[1000] whitespace-nowrap rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs font-medium text-slate-100 opacity-0 shadow-xl transition-opacity group-hover:opacity-100">
            {isMarathi ? 'Switch to English' : 'मराठीमध्ये बदला'}
          </span>
        </button>

        <button
          onClick={onResetDemo}
          title={labels.reset}
          className="group relative flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 transition hover:bg-slate-800 hover:text-amber-400"
        >
          <RotateCcw className="h-4 w-4" />
          <span className="pointer-events-none absolute left-14 z-[1000] whitespace-nowrap rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs font-medium text-slate-100 opacity-0 shadow-xl transition-opacity group-hover:opacity-100">
            {labels.reset}
          </span>
        </button>

        <div
          title={labels.gis}
          className="group relative flex h-9 w-9 items-center justify-center rounded-lg border border-slate-800 bg-slate-900/80 text-emerald-400"
        >
          <ShieldCheck className="h-4 w-4" />
          <span className="pointer-events-none absolute left-14 z-[1000] whitespace-nowrap rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs font-medium text-slate-100 opacity-0 shadow-xl transition-opacity group-hover:opacity-100">
            {labels.gis}
          </span>
        </div>
      </div>
    </aside>
  );
}
