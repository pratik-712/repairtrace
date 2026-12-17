
import React from 'react';
import { AlertTriangle, ChevronRight, Plus, Search } from 'lucide-react';

export default function TopBar({
  activeTab,
  selectedIncident,
  searchQuery,
  setSearchQuery,
  municipalityFilter,
  setMunicipalityFilter,
  onNavigate,
  recurringCount,
  language = 'en',
}) {
  const mr = language === 'mr';

  const breadcrumbLabel =
    activeTab === 'dashboard'
      ? mr ? 'पुणे आणि PCMC थेट नकाशा' : 'Pune & PCMC Live Map'
      : activeTab === 'incidents'
      ? mr ? 'कायमस्वरूपी मालमत्ता नोंदणी' : 'Permanent Asset Registry'
      : activeTab === 'report'
      ? mr ? 'नागरिक तक्रार नोंदणी' : 'Citizen Damage Intake'
      : selectedIncident
      ? `${mr ? 'मालमत्ता इतिहास' : 'Asset History'} (${selectedIncident.id})`
      : mr ? 'मालमत्ता कालरेषा' : 'Asset Timeline';

  const municipalityOptions = [
    { id: 'ALL', label: mr ? 'संपूर्ण पुणे क्षेत्र' : 'All Pune Metro' },
    { id: 'PMC', label: mr ? 'PMC (पुणे)' : 'PMC (Pune)' },
    { id: 'PCMC', label: 'PCMC' },
  ];

  return (
    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800/80 bg-[#13161b] px-5 py-3.5">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2 text-sm">
          <button
            onClick={() => onNavigate('dashboard')}
            className="font-medium text-slate-400 transition hover:text-white"
          >
            RepairTrace
          </button>
          <ChevronRight className="h-4 w-4 text-slate-600" />
          <span className="font-semibold text-slate-100">{breadcrumbLabel}</span>
        </div>

        <div className="flex items-center rounded-lg border border-slate-800 bg-[#1a1e26] p-0.5 text-[11px] font-semibold">
          {municipalityOptions.map((item) => (
            <button
              key={item.id}
              onClick={() => setMunicipalityFilter(item.id)}
              className={`rounded-md px-2.5 py-1 transition ${
                municipalityFilter === item.id
                  ? 'bg-amber-400 text-slate-950'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              if (activeTab === 'dashboard' && e.target.value.trim().length > 0) {
                onNavigate('incidents');
              }
            }}
            placeholder={
              mr
                ? 'वाकड, FC रोड, निगडी, खराडी शोधा...'
                : 'Search Wakad, FC Road, Nigdi, Kharadi...'
            }
            aria-label={mr ? 'मालमत्ता शोधा' : 'Search assets'}
            className="w-56 rounded-lg border border-slate-800 bg-[#1a1e26] py-1.5 pl-9 pr-3 text-xs text-slate-200 placeholder-slate-500 focus:border-slate-600 focus:outline-none sm:w-64"
          />
        </div>

        <button
          onClick={() => onNavigate('report')}
          className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-rose-500"
        >
          <Plus className="h-3.5 w-3.5" />
          {mr ? 'नुकसान नोंदवा' : 'Report Damage'}
        </button>

        {recurringCount > 0 && (
          <button
            onClick={() => onNavigate('incidents')}
            title={mr ? 'पुन्हा बिघाड झालेली ठिकाणे पहा' : 'View recurring failure hotspots'}
            className="hidden items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1.5 text-xs font-semibold text-rose-400 hover:bg-rose-500/20 lg:inline-flex"
          >
            <AlertTriangle className="h-3.5 w-3.5" />
            {recurringCount} {mr ? 'वारंवार बिघाड' : 'Chronic Alerts'}
          </button>
        )}
      </div>
    </header>
  );
}
