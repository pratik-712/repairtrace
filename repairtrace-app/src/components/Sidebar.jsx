import React from 'react';
import {
  Activity,
  LayoutGrid,
  ListFilter,
  PlusCircle,
  RotateCcw,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';

export default function Sidebar({ activeTab, setActiveTab, onResetDemo }) {
  const navItems = [
    {
      id: 'dashboard',
      label: 'Pune & PCMC Overview',
      icon: LayoutGrid,
    },
    {
      id: 'incidents',
      label: 'Asset Registry',
      icon: ListFilter,
    },
    {
      id: 'report',
      label: 'Citizen Report',
      icon: PlusCircle,
    },
    {
      id: 'ai',
      label: 'RepairTrace AI',
      icon: Sparkles,
    },
  ];

  return (
    <aside className="flex w-16 shrink-0 flex-col items-center justify-between border-r border-slate-800/80 bg-[#13161b] py-4 sm:w-20">
      <div className="flex flex-col items-center gap-6">
        <button
          onClick={() => setActiveTab('dashboard')}
          title="RepairTrace Pune & PCMC Operations Center"
          className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-rose-500 text-slate-950 shadow-lg shadow-rose-500/10 transition hover:scale-105"
        >
          <Activity className="h-6 w-6 stroke-[2.5]" />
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
          onClick={onResetDemo}
          title="Reset Pune & PCMC Demo Data"
          className="group relative flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 transition hover:bg-slate-800 hover:text-amber-400"
        >
          <RotateCcw className="h-4 w-4" />
          <span className="pointer-events-none absolute left-14 z-[1000] whitespace-nowrap rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs font-medium text-slate-100 opacity-0 shadow-xl transition-opacity group-hover:opacity-100">
            Reset Demo Data
          </span>
        </button>
        <div
          title="Pune & PCMC Hackathon Prototype"
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-800 bg-slate-900/80 text-amber-400"
        >
          <ShieldAlert className="h-4 w-4" />
        </div>
      </div>
    </aside>
  );
}
