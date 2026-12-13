import React, { useState } from 'react';
import {
  ArrowRight,
  Calendar,
  MapPin,
  Search,
  Wrench,
} from 'lucide-react';
import StatusBadge from '../components/StatusBadge';

export default function IncidentList({
  incidents,
  onSelectIncident,
  externalSearch = '',
}) {
  const [localSearch, setLocalSearch] = useState(externalSearch);
  const [statusFilter, setStatusFilter] = useState('ALL');

  const query = localSearch || externalSearch;

  const filteredIncidents = incidents.filter((item) => {
    const matchesSearch =
      item.id.toLowerCase().includes(query.toLowerCase()) ||
      item.location.toLowerCase().includes(query.toLowerCase()) ||
      item.zone.toLowerCase().includes(query.toLowerCase()) ||
      item.category.toLowerCase().includes(query.toLowerCase());

    const matchesStatus =
      statusFilter === 'ALL' ||
      item.status.toUpperCase() === statusFilter.toUpperCase();

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white">
            Pune & PCMC Permanent Asset Registry
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Every physical defect across PMC & PCMC wards retains one permanent
            Incident ID across its repair history.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {['ALL', 'RECURRING', 'OPEN', 'REPAIRED'].map((tab) => (
            <button
              key={tab}
              onClick={() => setStatusFilter(tab)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                statusFilter === tab
                  ? 'bg-amber-400 text-slate-950'
                  : 'border border-slate-800 bg-[#151920] text-slate-300 hover:bg-slate-800'
              }`}
            >
              {tab === 'ALL' ? 'All Assets' : tab}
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
          placeholder="Filter by ID (RT-1042), Wakad, FC Road, Nigdi, Kharadi, Swargate..."
          className="w-full rounded-xl border border-slate-800 bg-[#151920] py-2.5 pl-10 pr-4 text-sm text-slate-100 placeholder-slate-500 focus:border-slate-600 focus:outline-none"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {filteredIncidents.map((incident) => {
          const latestEvent = incident.timeline[incident.timeline.length - 1];
          return (
            <div
              key={incident.id}
              onClick={() => onSelectIncident(incident.id)}
              className="group flex cursor-pointer flex-col justify-between rounded-xl border border-slate-800/90 bg-[#151920] p-5 shadow-sm transition hover:border-slate-600 hover:bg-[#191e27]"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-sky-500/15 px-2 py-1 text-[11px] font-bold text-sky-300 ring-1 ring-sky-500/30">
                      {incident.municipality}
                    </span>
                    <span className="rounded-md bg-slate-900 px-2.5 py-1 font-mono text-xs font-bold text-amber-400 ring-1 ring-slate-700">
                      {incident.id}
                    </span>
                    <span className="text-xs font-medium text-slate-400">
                      {incident.category}
                    </span>
                  </div>
                  <StatusBadge
                    status={incident.status}
                    recurrenceCount={incident.recurrenceCount}
                  />
                </div>

                <h3 className="mt-3 text-base font-bold text-white group-hover:text-amber-300">
                  {incident.location}
                </h3>

                <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400">
                  <span className="flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-slate-500" />
                    {incident.zone}
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5 text-slate-500" />
                    Minted: {incident.createdAt}
                  </span>
                </div>

                {latestEvent && (
                  <div className="mt-4 rounded-lg border border-slate-800 bg-[#101318] p-3 text-xs text-slate-300">
                    <span className="font-semibold text-amber-400">
                      Latest ({latestEvent.date}):{' '}
                    </span>
                    {latestEvent.title}
                  </div>
                )}
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-800/80 pt-3 text-xs">
                <span className="flex items-center gap-1.5 font-medium text-slate-400">
                  <Wrench className="h-3.5 w-3.5 text-slate-500" />
                  {incident.repairCount} repairs • {incident.timeline.length}{' '}
                  evidence logs
                </span>
                <span className="inline-flex items-center gap-1 font-semibold text-slate-200 transition-transform group-hover:translate-x-0.5">
                  Open Timeline
                  <ArrowRight className="h-3.5 w-3.5 text-amber-400" />
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
