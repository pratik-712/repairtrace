import React, { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  CheckCircle2,
  Info,
  Layers,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import CityOperationsMap from '../components/CityOperationsMap';
import StatusBadge from '../components/StatusBadge';
import { ANALYTICS_SERIES } from '../data/initialIncidents';

export default function Dashboard({
  incidents,
  onSelectIncident,
  municipalityFilter,
}) {
  const [alertFilter, setAlertFilter] = useState('ALL');

  const totalAssets = incidents.length;
  const recurringList = incidents.filter(
    (i) => i.status === 'Recurring' || i.recurrenceCount > 0
  );
  const repairedList = incidents.filter((i) => i.status === 'Repaired');
  const openList = incidents.filter((i) => i.status === 'Open');

  const totalRepairs = incidents.reduce((sum, i) => sum + i.repairCount, 0);
  const durabilityScore =
    totalAssets > 0
      ? Math.max(
          0,
          Math.round(((totalAssets - recurringList.length) / totalAssets) * 100)
        )
      : 100;

  const liveFeed = incidents
    .flatMap((inc) =>
      inc.timeline.map((ev) => ({
        ...ev,
        incidentId: inc.id,
        municipality: inc.municipality,
        location: inc.location,
        zone: inc.zone,
        status: inc.status,
      }))
    )
    .filter((item) => {
      if (alertFilter === 'ALL') return true;
      return item.type === alertFilter;
    })
    .slice(0, 10);

  return (
    <div className="space-y-5">
      {/* Row 1: 5 KPI Metric Cards */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-xl border border-slate-800/90 bg-[#151920] p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">
              {municipalityFilter === 'ALL'
                ? 'Pune + PCMC Assets'
                : `${municipalityFilter} Tracked Assets`}
            </span>
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-rose-500/15 text-rose-400">
              <Layers className="h-3.5 w-3.5" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <div>
              <span className="text-2xl font-bold text-white">
                {totalAssets}
              </span>
              <span className="ml-1.5 text-xs text-slate-400">sites</span>
            </div>
            <span className="flex items-center gap-0.5 text-[11px] font-semibold text-emerald-400">
              <ArrowUpRight className="h-3 w-3" /> Active
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800/90 bg-[#151920] p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">
              Repair Durability Index
            </span>
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-emerald-500/15 text-emerald-400">
              <ShieldCheck className="h-3.5 w-3.5" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <div>
              <span className="text-2xl font-bold text-white">
                {durabilityScore}
              </span>
              <span className="ml-1 text-xs text-slate-400">/100</span>
            </div>
            <span className="flex items-center gap-0.5 text-[11px] font-semibold text-emerald-400">
              <ArrowUpRight className="h-3 w-3" /> 8%
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800/90 bg-[#151920] p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">
              Repairs Holding
            </span>
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-cyan-500/15 text-cyan-400">
              <CheckCircle2 className="h-3.5 w-3.5" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <div>
              <span className="text-2xl font-bold text-white">
                {repairedList.length}
              </span>
              <span className="ml-1.5 text-xs text-slate-400">verified</span>
            </div>
            <span className="flex items-center gap-0.5 text-[11px] font-semibold text-emerald-400">
              <ArrowUpRight className="h-3 w-3" /> Holding
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-rose-500/30 bg-[#19151a] p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-rose-300">
              Recurring Failures
            </span>
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-rose-500/20 text-rose-400">
              <AlertTriangle className="h-3.5 w-3.5" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <div>
              <span className="text-2xl font-bold text-rose-400">
                {recurringList.length}
              </span>
              <span className="ml-1.5 text-xs text-rose-300/80">hotspots</span>
            </div>
            <span className="rounded bg-rose-500/20 px-1.5 py-0.5 text-[10px] font-bold text-rose-300">
              Audit Needed
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800/90 bg-[#151920] p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">
              Field Work Orders
            </span>
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-amber-500/15 text-amber-400">
              <Wrench className="h-3.5 w-3.5" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <div>
              <span className="text-2xl font-bold text-white">
                {totalRepairs}
              </span>
              <span className="ml-1.5 text-xs text-slate-400">repairs</span>
            </div>
            <span className="text-[11px] font-medium text-amber-400">
              {openList.length} open
            </span>
          </div>
        </div>
      </div>

      {/* Row 2: Real Interactive Pune & PCMC Map + Real-Time Lifecycle Events */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="xl:col-span-7">
          <CityOperationsMap
            incidents={incidents}
            onSelectIncident={onSelectIncident}
            municipalityFilter={municipalityFilter}
          />
        </div>

        <div className="flex h-[430px] flex-col rounded-xl border border-slate-800/90 bg-[#151920] shadow-lg xl:col-span-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 px-4 py-3">
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-rose-400" />
              <h2 className="text-sm font-bold text-white">
                Pune & PCMC Lifecycle Events
              </h2>
            </div>

            <div className="flex items-center gap-1 text-[11px]">
              {[
                { id: 'ALL', label: 'All' },
                { id: 'RECURRENCE', label: 'Recurrence' },
                { id: 'REPAIR', label: 'Repaired' },
                { id: 'REPORT', label: 'Reported' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setAlertFilter(tab.id)}
                  className={`rounded-md px-2 py-1 font-medium transition ${
                    alertFilter === tab.id
                      ? 'bg-slate-800 text-white underline decoration-amber-400 underline-offset-4'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-12 border-b border-slate-800/80 bg-[#12151b] px-4 py-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">
            <div className="col-span-3">Body / ID</div>
            <div className="col-span-4">Event</div>
            <div className="col-span-3">Corridor</div>
            <div className="col-span-2 text-right">Status</div>
          </div>

          <div className="flex-1 divide-y divide-slate-800/60 overflow-y-auto">
            {liveFeed.map((ev) => (
              <div
                key={ev.eventId}
                onClick={() => onSelectIncident(ev.incidentId)}
                className="grid cursor-pointer grid-cols-12 items-center gap-2 px-4 py-2.5 text-xs transition hover:bg-slate-800/50"
              >
                <div className="col-span-3 flex items-center gap-1 font-mono text-[11px] font-bold">
                  <span className="rounded bg-slate-800 px-1 py-0.5 text-[9px] text-sky-300">
                    {ev.municipality}
                  </span>
                  <span className="text-amber-400">{ev.incidentId}</span>
                </div>
                <div className="col-span-4 truncate font-medium text-slate-200">
                  {ev.title}
                </div>
                <div className="col-span-3 truncate text-[11px] text-slate-400">
                  {ev.location}
                </div>
                <div className="col-span-2 flex justify-end">
                  <StatusBadge status={ev.status} recurrenceCount={1} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Row 3: 4 Bottom Telemetry & Trend Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-800/90 bg-[#151920] p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">
              PMC + PCMC Repairs Logged
            </span>
            <span className="flex items-center gap-0.5 text-[11px] font-semibold text-rose-400">
              <ArrowDownRight className="h-3 w-3" /> Monsoon Surge
            </span>
          </div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="text-xl font-bold text-white">1,248</span>
            <span className="text-[11px] text-slate-500">work orders</span>
          </div>
          <div className="mt-4 flex h-20 items-end justify-between gap-1.5 pt-2">
            {ANALYTICS_SERIES.monthlyRepairs.map((bar) => (
              <div
                key={bar.label}
                className="flex flex-1 flex-col items-center gap-1"
              >
                <div
                  style={{ height: `${bar.value}%` }}
                  className="w-full rounded-t bg-gradient-to-t from-rose-950/60 via-rose-500/80 to-rose-400"
                />
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-slate-800/90 bg-[#151920] p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">
              First-Time Fix Hold Rate
            </span>
            <span className="flex items-center gap-0.5 text-[11px] font-semibold text-emerald-400">
              <ArrowUpRight className="h-3 w-3" /> 8% vs last quarter
            </span>
          </div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="text-xl font-bold text-white">78%</span>
            <span className="text-[11px] text-slate-500">90-day survival</span>
          </div>
          <svg viewBox="0 0 240 70" className="mt-3 h-20 w-full overflow-visible">
            <defs>
              <linearGradient id="emeraldGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10b981" stopOpacity="0.35" />
                <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d="M 0 55 C 35 15, 65 25, 105 42 C 145 55, 185 20, 240 16 L 240 70 L 0 70 Z"
              fill="url(#emeraldGrad)"
            />
            <path
              d="M 0 55 C 35 15, 65 25, 105 42 C 145 55, 185 20, 240 16"
              fill="none"
              stroke="#10b981"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </svg>
        </div>

        <div className="rounded-xl border border-slate-800/90 bg-[#151920] p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">
              Mean Ward Dispatch Time
            </span>
            <span className="flex items-center gap-0.5 text-[11px] font-semibold text-emerald-400">
              <ArrowUpRight className="h-3 w-3" /> 15% faster
            </span>
          </div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="text-xl font-bold text-white">6d 14h</span>
            <span className="text-[11px] text-slate-500">avg turnaround</span>
          </div>
          <svg viewBox="0 0 240 70" className="mt-3 h-20 w-full overflow-visible">
            <defs>
              <linearGradient id="tealGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#2dd4bf" stopOpacity="0.3" />
                <stop offset="100%" stopColor="#2dd4bf" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d="M 0 42 C 45 48, 75 18, 125 38 C 170 55, 205 28, 240 22 L 240 70 L 0 70 Z"
              fill="url(#tealGrad)"
            />
            <path
              d="M 0 42 C 45 48, 75 18, 125 38 C 170 55, 205 28, 240 22"
              fill="none"
              stroke="#2dd4bf"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </svg>
        </div>

        <div className="rounded-xl border border-slate-800/90 bg-[#151920] p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">
              Citizen Verification Rating
            </span>
            <span className="flex items-center gap-0.5 text-[11px] font-semibold text-amber-400">
              <ArrowUpRight className="h-3 w-3" /> 0.3% vs last month
            </span>
          </div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="text-xl font-bold text-white">4.6</span>
            <span className="text-[11px] text-slate-500">/ 5.0 rating</span>
          </div>
          <svg viewBox="0 0 240 70" className="mt-3 h-20 w-full overflow-visible">
            <defs>
              <linearGradient id="amberGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.32" />
                <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d="M 0 50 C 40 52, 85 18, 130 34 C 175 50, 200 22, 240 26 L 240 70 L 0 70 Z"
              fill="url(#amberGrad)"
            />
            <path
              d="M 0 50 C 40 52, 85 18, 130 34 C 175 50, 200 22, 240 26"
              fill="none"
              stroke="#f59e0b"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>

      {/* Prototype Scope Note */}
      <div className="flex items-center gap-2.5 rounded-xl border border-slate-800/80 bg-[#13161b] px-4 py-2.5 text-[11px] text-slate-400">
        <Info className="h-4 w-4 shrink-0 text-amber-400" />
        <span>
          <strong className="text-slate-200">Prototype Scope Disclaimer:</strong>{' '}
          Spatial recurrence linking across PMC and PCMC corridors uses
          deterministic location matching to demonstrate permanent asset
          memory—not live municipal Sarathi/ERP integration.
        </span>
      </div>
    </div>
  );
}
