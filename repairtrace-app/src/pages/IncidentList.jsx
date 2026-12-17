
import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  MapPin,
  Search,
  Wrench,
} from 'lucide-react';
import StatusBadge from '../components/StatusBadge';

const translations = {
  en: {
    title: 'Pune & PCMC Permanent Asset Registry',
    description: 'Every physical defect across PMC & PCMC wards retains one permanent Incident ID across its repair history.',
    all: 'All Assets',
    recurring: 'Recurring',
    open: 'Open',
    repaired: 'Repaired',
    search: 'Filter by ID (RT-1042), Wakad, FC Road, Nigdi, Kharadi, Swargate...',
    minted: 'Created:',
    latest: 'Latest',
    repairs: 'repairs',
    logs: 'evidence logs',
    timeline: 'Open Timeline',
    empty: 'No matching assets found.',
  },
  mr: {
    title: 'पुणे आणि PCMC कायमस्वरूपी मालमत्ता नोंदणी',
    description: 'PMC आणि PCMC प्रभागांमधील प्रत्येक भौतिक दोषाला त्याच्या संपूर्ण दुरुस्ती इतिहासासाठी एक कायमस्वरूपी Incident ID दिला जातो.',
    all: 'सर्व मालमत्ता',
    recurring: 'पुनरावृत्ती',
    open: 'प्रलंबित',
    repaired: 'दुरुस्त',
    search: 'ID (RT-1042), वाकड, FC रोड, निगडी, खराडी किंवा स्वारगेट शोधा...',
    minted: 'नोंदणी:',
    latest: 'अलीकडील नोंद',
    repairs: 'दुरुस्त्या',
    logs: 'पुरावा नोंदी',
    timeline: 'टाइमलाइन उघडा',
    empty: 'जुळणाऱ्या मालमत्ता आढळल्या नाहीत.',
  },
};

const normalize = (value) =>
  String(value ?? '').toLowerCase();

export default function IncidentList({
  incidents = [],
  onSelectIncident,
  externalSearch = '',
  language = 'en',
}) {
  const mr = language === 'mr';
  const t = translations[mr ? 'mr' : 'en'];

  const [localSearch, setLocalSearch] = useState(externalSearch);
  const [statusFilter, setStatusFilter] = useState('ALL');

  useEffect(() => {
    setLocalSearch(externalSearch);
  }, [externalSearch]);

  const query = localSearch || externalSearch;

  const filteredIncidents = incidents.filter((item) => {
    const matchesSearch = [
      item.id,
      item.location,
      item.zone,
      item.category,
      item.municipality,
    ].some((value) => normalize(value).includes(normalize(query)));

    const status = normalize(item.status).toUpperCase();

    const matchesStatus =
      statusFilter === 'ALL' ||
      (statusFilter === 'RECURRING'
        ? status === 'RECURRING' || Number(item.recurrenceCount) > 0
        : status === statusFilter);

    return matchesSearch && matchesStatus;
  });

  const tabs = [
    { id: 'ALL', label: t.all },
    { id: 'RECURRING', label: t.recurring },
    { id: 'OPEN', label: t.open },
    { id: 'REPAIRED', label: t.repaired },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white">
            {t.title}
          </h1>
          <p className="mt-1 max-w-2xl text-xs leading-5 text-slate-400">
            {t.description}
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                statusFilter === tab.id
                  ? 'bg-amber-400 text-slate-950'
                  : 'border border-slate-800 bg-[#151920] text-slate-300 hover:bg-slate-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
        <input
          type="text"
          value={localSearch}
          onChange={(e) => setLocalSearch(e.target.value)}
          placeholder={t.search}
          className="w-full rounded-xl border border-slate-800 bg-[#151920] py-2.5 pl-10 pr-4 text-sm text-slate-100 placeholder-slate-500 focus:border-slate-600 focus:outline-none"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {filteredIncidents.map((incident) => {
          const timeline = Array.isArray(incident.timeline)
            ? incident.timeline
            : [];

          const latestEvent = timeline.length > 0
            ? timeline[timeline.length - 1]
            : null;

          return (
            <div
              key={incident.id}
              onClick={() => onSelectIncident?.(incident.id)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  onSelectIncident?.(incident.id);
                }
              }}
              role="button"
              tabIndex={0}
              className="group flex cursor-pointer flex-col justify-between rounded-xl border border-slate-800/90 bg-[#151920] p-5 shadow-sm transition hover:border-slate-600 hover:bg-[#191e27] focus:outline-none focus:ring-2 focus:ring-amber-400/50"
            >
              <div>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-sky-500/15 px-2 py-1 text-[11px] font-bold text-sky-300 ring-1 ring-sky-500/30">
                      {incident.municipality || '—'}
                    </span>

                    <span className="rounded-md bg-slate-900 px-2.5 py-1 font-mono text-xs font-bold text-amber-400 ring-1 ring-slate-700">
                      {incident.id}
                    </span>

                    <span className="text-xs font-medium text-slate-400">
                      {incident.category || '—'}
                    </span>
                  </div>

                  <StatusBadge
                    status={incident.status}
                    recurrenceCount={incident.recurrenceCount}
                  />
                </div>

                <h3 className="mt-3 text-base font-bold text-white group-hover:text-amber-300">
                  {incident.location || '—'}
                </h3>

                <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400">
                  <span className="flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-slate-500" />
                    {incident.zone || '—'}
                  </span>

                  <span className="flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5 text-slate-500" />
                    {t.minted} {incident.createdAt || '—'}
                  </span>
                </div>

                {latestEvent && (
                  <div className="mt-4 rounded-lg border border-slate-800 bg-[#101318] p-3 text-xs text-slate-300">
                    <span className="font-semibold text-amber-400">
                      {t.latest} ({latestEvent.date || '—'}):{' '}
                    </span>
                    {latestEvent.title || '—'}
                  </div>
                )}
              </div>

              <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-800/80 pt-3 text-xs">
                <span className="flex items-center gap-1.5 font-medium text-slate-400">
                  <Wrench className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                  {incident.repairCount ?? 0} {t.repairs} • {timeline.length}{' '}
                  {t.logs}
                </span>

                <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-slate-200 transition-transform group-hover:translate-x-0.5">
                  {t.timeline}
                  <ArrowRight className="h-3.5 w-3.5 text-amber-400" />
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {filteredIncidents.length === 0 && (
        <div className="rounded-xl border border-slate-800 bg-[#151920] p-8 text-center text-sm text-slate-400">
          {t.empty}
        </div>
      )}
    </div>
  );
}
