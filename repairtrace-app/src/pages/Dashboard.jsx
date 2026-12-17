
import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Info,
  Layers,
  ShieldCheck,
  Wrench,
  ClipboardList,
  MapPin,
} from 'lucide-react';
import CityOperationsMap from '../components/CityOperationsMap';
import StatusBadge from '../components/StatusBadge';

const translations = {
  en: {
    overviewAssets: 'Pune + PCMC Assets',
    trackedAssets: 'Tracked Assets',
    assetUnit: 'assets',
    registered: 'registered',
    open: 'Open Incidents',
    awaiting: 'awaiting action',
    repaired: 'Repaired Assets',
    marked: 'marked repaired',
    recurring: 'Recurring Assets',
    repairEvents: 'Repair Events',
    verified: 'verified',
    audit: 'Lifecycle Audit Trail',
    all: 'All',
    reports: 'Reports',
    repairs: 'Repairs',
    verifications: 'Verified',
    recurrences: 'Recurrences',
    assetId: 'Asset ID',
    event: 'Event',
    location: 'Location',
    status: 'Status',
    noEvents: 'No lifecycle events found for this filter.',
    verificationRate: 'Repair Verification Rate',
    citizenReports: 'Citizen Reports',
    auditEvents: 'Audit Trail Events',
    recurrenceEvents: 'Recurrence Events',
    assetsFlagged: 'assets currently flagged as recurring',
    reportDetail: 'Report events recorded in incident timelines',
    verificationDetail: 'verification events recorded',
    municipality: 'Municipality Comparison',
    municipalityDetail: 'Counts calculated from all currently loaded incident records.',
    priority: 'Recurring Assets Requiring Attention',
    noRecurring: 'No recurring assets are currently recorded in this view.',
    municipalityMissing: 'Municipality not recorded',
    recurrence: 'recurrence(s)',
    dataNote: 'Data and integration note:',
    disclaimer: 'Dashboard metrics are calculated from the incident and timeline records currently loaded by RepairTrace. Spatial recurrence linking uses deterministic location matching. This prototype is not connected to live PMC or PCMC Sarathi/ERP systems. Verification counts reflect recorded verification events, not an external government audit.',
    empty: 'No recorded data',
  },
  mr: {
    overviewAssets: 'पुणे + PCMC मालमत्ता',
    trackedAssets: 'नोंदवलेल्या मालमत्ता',
    assetUnit: 'मालमत्ता',
    registered: 'नोंदणीकृत',
    open: 'प्रलंबित तक्रारी',
    awaiting: 'कारवाई बाकी',
    repaired: 'दुरुस्त मालमत्ता',
    marked: 'दुरुस्त म्हणून नोंद',
    recurring: 'पुनरावृत्ती मालमत्ता',
    repairEvents: 'दुरुस्ती घटना',
    verified: 'पडताळलेल्या',
    audit: 'घटनाक्रम लेखापरीक्षण',
    all: 'सर्व',
    reports: 'तक्रारी',
    repairs: 'दुरुस्ती',
    verifications: 'पडताळणी',
    recurrences: 'पुनरावृत्ती',
    assetId: 'मालमत्ता ID',
    event: 'घटना',
    location: 'ठिकाण',
    status: 'स्थिती',
    noEvents: 'या फिल्टरसाठी कोणत्याही घटना नोंदलेल्या नाहीत.',
    verificationRate: 'दुरुस्ती पडताळणी दर',
    citizenReports: 'नागरिकांच्या तक्रारी',
    auditEvents: 'लेखापरीक्षण नोंदी',
    recurrenceEvents: 'पुनरावृत्ती घटना',
    assetsFlagged: 'मालमत्ता पुनरावृत्ती म्हणून नोंदल्या आहेत',
    reportDetail: 'घटनाक्रमात नोंदवलेल्या तक्रारी',
    verificationDetail: 'नोंदवलेल्या पडताळणी घटना',
    municipality: 'महानगरपालिका तुलना',
    municipalityDetail: 'सध्या लोड केलेल्या सर्व तक्रार नोंदींवर आधारित आकडेवारी.',
    priority: 'लक्ष देण्याची गरज असलेल्या पुनरावृत्ती मालमत्ता',
    noRecurring: 'या दृश्यात पुनरावृत्ती मालमत्ता नोंदलेल्या नाहीत.',
    municipalityMissing: 'महानगरपालिका नोंदलेली नाही',
    recurrence: 'पुनरावृत्ती',
    dataNote: 'माहिती आणि एकत्रीकरण टीप:',
    disclaimer: 'डॅशबोर्डची आकडेवारी RepairTrace मध्ये सध्या लोड केलेल्या तक्रारी आणि घटनाक्रम नोंदींवर आधारित आहे. पुनरावृत्ती ओळखण्यासाठी निश्चित स्थान-जुळवणी वापरली जाते. हा नमुना PMC किंवा PCMC च्या थेट Sarathi/ERP प्रणालीशी जोडलेला नाही. पडताळणीची संख्या ही नोंदवलेल्या पडताळणी घटनांवर आधारित आहे; ती सरकारी लेखापरीक्षण नाही.',
    empty: 'माहिती नोंदलेली नाही',
  },
};

export default function Dashboard({
  incidents = [],
  onSelectIncident,
  municipalityFilter = 'ALL',
  language = 'en',
}) {
  const mr = language === 'mr';
  const t = translations[mr ? 'mr' : 'en'];

  const [alertFilter, setAlertFilter] = useState('ALL');

  const scopedIncidents = useMemo(() => {
    if (municipalityFilter === 'ALL') return incidents;

    return incidents.filter(
      (incident) =>
        String(incident.municipality || '').toUpperCase() ===
        municipalityFilter.toUpperCase()
    );
  }, [incidents, municipalityFilter]);

  const getTimeline = (incident) =>
    Array.isArray(incident.timeline) ? incident.timeline : [];

  const totalAssets = scopedIncidents.length;

  const openList = scopedIncidents.filter(
    (incident) => incident.status === 'Open'
  );

  const repairedList = scopedIncidents.filter(
    (incident) => incident.status === 'Repaired'
  );

  const recurringList = scopedIncidents.filter(
    (incident) =>
      incident.status === 'Recurring' ||
      Number(incident.recurrenceCount || 0) > 0
  );

  const repairEvents = scopedIncidents.flatMap((incident) =>
    getTimeline(incident).filter((event) => event.type === 'REPAIR')
  );

  const verifiedRepairEvents = repairEvents.filter(
    (event) => event.verificationStatus === 'VERIFIED'
  );

  const verificationEvents = scopedIncidents.flatMap((incident) =>
    getTimeline(incident).filter((event) => event.type === 'VERIFICATION')
  );

  const recurrenceEvents = scopedIncidents.flatMap((incident) =>
    getTimeline(incident).filter((event) => event.type === 'RECURRENCE')
  );

  const reportEvents = scopedIncidents.flatMap((incident) =>
    getTimeline(incident).filter((event) => event.type === 'REPORT')
  );

  const totalRepairs = repairEvents.length;
  const verifiedRepairs = verifiedRepairEvents.length;

  const verificationRate =
    totalRepairs > 0
      ? Math.round((verifiedRepairs / totalRepairs) * 100)
      : 0;

  const recurrenceRate =
    totalAssets > 0
      ? Math.round((recurringList.length / totalAssets) * 100)
      : 0;

  // Municipality comparison intentionally uses all loaded records,
  // independently of the selected dashboard municipality filter.
  const municipalityStats = ['PMC', 'PCMC'].map((municipality) => {
    const records = incidents.filter(
      (incident) =>
        String(incident.municipality || '').toUpperCase() === municipality
    );

    return {
      municipality,
      assets: records.length,
      open: records.filter((item) => item.status === 'Open').length,
      repaired: records.filter((item) => item.status === 'Repaired').length,
      recurring: records.filter(
        (item) =>
          item.status === 'Recurring' ||
          Number(item.recurrenceCount || 0) > 0
      ).length,
    };
  });

  const liveFeed = scopedIncidents
    .flatMap((incident) =>
      getTimeline(incident).map((event, index) => ({
        ...event,
        eventId: event.eventId || `${incident.id}-${event.type}-${index}`,
        incidentId: incident.id,
        municipality: incident.municipality,
        location: incident.location,
        zone: incident.zone,
        status: incident.status,
      }))
    )
    .filter((event) => {
      if (alertFilter === 'ALL') return true;
      return event.type === alertFilter;
    })
    .sort((a, b) => {
      const dateA = new Date(a.date || 0).getTime();
      const dateB = new Date(b.date || 0).getTime();

      if (!Number.isFinite(dateA)) return 1;
      if (!Number.isFinite(dateB)) return -1;
      return dateB - dateA;
    })
    .slice(0, 15);

  const priorityAssets = [...recurringList]
    .sort(
      (a, b) =>
        Number(b.recurrenceCount || 0) -
        Number(a.recurrenceCount || 0)
    )
    .slice(0, 5);

  const eventCount = scopedIncidents.reduce(
    (sum, incident) => sum + getTimeline(incident).length,
    0
  );

  const formatCount = (value) =>
    Number(value || 0).toLocaleString(mr ? 'mr-IN' : 'en-IN');

  const filterTabs = [
    { id: 'ALL', label: t.all },
    { id: 'REPORT', label: t.reports },
    { id: 'REPAIR', label: t.repairs },
    { id: 'VERIFICATION', label: t.verifications },
    { id: 'RECURRENCE', label: t.recurrences },
  ];

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
        <MetricCard
          label={
            municipalityFilter === 'ALL'
              ? t.overviewAssets
              : `${municipalityFilter} ${t.trackedAssets}`
          }
          value={formatCount(totalAssets)}
          suffix={t.registered}
          icon={<Layers className="h-3.5 w-3.5" />}
          color="rose"
        />

        <MetricCard
          label={t.open}
          value={formatCount(openList.length)}
          suffix={t.awaiting}
          icon={<ClipboardList className="h-3.5 w-3.5" />}
          color="amber"
        />

        <MetricCard
          label={t.repaired}
          value={formatCount(repairedList.length)}
          suffix={t.marked}
          icon={<CheckCircle2 className="h-3.5 w-3.5" />}
          color="cyan"
        />

        <MetricCard
          label={t.recurring}
          value={formatCount(recurringList.length)}
          suffix={`${recurrenceRate}% ${mr ? 'नोंदवलेल्या मालमत्तांपैकी' : 'of tracked assets'}`}
          icon={<AlertTriangle className="h-3.5 w-3.5" />}
          color="red"
        />

        <MetricCard
          label={t.repairEvents}
          value={formatCount(totalRepairs)}
          suffix={`${formatCount(verifiedRepairs)} ${t.verified}`}
          icon={<Wrench className="h-3.5 w-3.5" />}
          color="emerald"
        />
      </div>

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
              <h2 className="text-sm font-bold text-white">{t.audit}</h2>
            </div>

            <div className="flex flex-wrap items-center gap-1 text-[11px]">
              {filterTabs.map((tab) => (
                <button
                  type="button"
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
            <div className="col-span-3">{t.assetId}</div>
            <div className="col-span-4">{t.event}</div>
            <div className="col-span-3">{t.location}</div>
            <div className="col-span-2 text-right">{t.status}</div>
          </div>

          <div className="flex-1 divide-y divide-slate-800/60 overflow-y-auto">
            {liveFeed.length > 0 ? (
              liveFeed.map((event) => (
                <button
                  type="button"
                  key={event.eventId}
                  onClick={() => onSelectIncident?.(event.incidentId)}
                  className="grid w-full grid-cols-12 items-center gap-2 px-4 py-3 text-left text-xs transition hover:bg-slate-800/50"
                >
                  <div className="col-span-3 min-w-0">
                    <span className="block truncate font-mono text-[11px] font-bold text-amber-400">
                      {event.incidentId}
                    </span>
                    <span className="text-[9px] text-slate-500">
                      {event.municipality || '—'}
                    </span>
                  </div>

                  <div className="col-span-4 min-w-0">
                    <span className="block truncate font-medium text-slate-200">
                      {event.title || event.type}
                    </span>
                    <span className="text-[10px] text-slate-500">
                      {event.type}
                    </span>
                  </div>

                  <div className="col-span-3 truncate text-[11px] text-slate-400">
                    {event.location || '—'}
                  </div>

                  <div className="col-span-2 flex justify-end">
                    {event.type === 'VERIFICATION' ||
                    event.verificationStatus === 'VERIFIED' ? (
                      <span className="rounded bg-emerald-500/10 px-1.5 py-1 text-[9px] font-semibold text-emerald-400">
                        {mr ? 'पडताळले' : 'Verified'}
                      </span>
                    ) : (
                      <StatusBadge
                        status={event.status}
                        recurrenceCount={1}
                      />
                    )}
                  </div>
                </button>
              ))
            ) : (
              <div className="flex h-full items-center justify-center px-5 text-center text-xs text-slate-500">
                {t.noEvents}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <SummaryCard
          title={t.verificationRate}
          value={`${verificationRate}%`}
          detail={`${formatCount(verifiedRepairs)} / ${formatCount(totalRepairs)} ${mr ? 'दुरुस्ती घटना पडताळल्या' : 'repair events verified'}`}
          icon={<ShieldCheck className="h-4 w-4 text-emerald-400" />}
        />

        <SummaryCard
          title={t.recurrenceEvents}
          value={formatCount(recurrenceEvents.length)}
          detail={`${formatCount(recurringList.length)} ${t.assetsFlagged}`}
          icon={<AlertTriangle className="h-4 w-4 text-rose-400" />}
        />

        <SummaryCard
          title={t.citizenReports}
          value={formatCount(reportEvents.length)}
          detail={t.reportDetail}
          icon={<MapPin className="h-4 w-4 text-sky-400" />}
        />

        <SummaryCard
          title={t.auditEvents}
          value={formatCount(eventCount)}
          detail={`${formatCount(verificationEvents.length)} ${t.verificationDetail}`}
          icon={<Activity className="h-4 w-4 text-amber-400" />}
        />
      </div>

      <section className="rounded-xl border border-slate-800/90 bg-[#151920] p-4">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold text-white">{t.municipality}</h2>
            <p className="mt-1 text-[11px] text-slate-500">
              {t.municipalityDetail}
            </p>
          </div>
          <Layers className="h-4 w-4 text-slate-400" />
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {municipalityStats.map((stats) => (
            <div
              key={stats.municipality}
              className="rounded-lg border border-slate-800 bg-[#11151b] p-4"
            >
              <div className="mb-3 flex items-center justify-between">
                <span className="text-sm font-bold text-white">
                  {stats.municipality}
                </span>
                <span className="text-lg font-bold text-sky-300">
                  {formatCount(stats.assets)}
                  <span className="ml-1 text-[10px] font-normal text-slate-500">
                    {t.assetUnit}
                  </span>
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                <MiniStat
                  label={t.open}
                  value={formatCount(stats.open)}
                  color="text-amber-400"
                />
                <MiniStat
                  label={t.repaired}
                  value={formatCount(stats.repaired)}
                  color="text-emerald-400"
                />
                <MiniStat
                  label={t.recurring}
                  value={formatCount(stats.recurring)}
                  color="text-rose-400"
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-slate-800/90 bg-[#151920] p-4">
        <div className="mb-3 flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 text-rose-400" />
          <h2 className="text-sm font-bold text-white">{t.priority}</h2>
        </div>

        {priorityAssets.length > 0 ? (
          <div className="divide-y divide-slate-800/70">
            {priorityAssets.map((incident) => (
              <button
                key={incident.id}
                type="button"
                onClick={() => onSelectIncident?.(incident.id)}
                className="flex w-full flex-wrap items-center justify-between gap-3 py-3 text-left hover:bg-slate-800/30"
              >
                <div className="min-w-0">
                  <span className="font-mono text-xs font-bold text-amber-400">
                    {incident.id}
                  </span>
                  <p className="mt-1 truncate text-xs text-slate-300">
                    {incident.title || incident.category} — {incident.location}
                  </p>
                  <p className="mt-1 text-[10px] text-slate-500">
                    {incident.municipality || t.municipalityMissing}
                  </p>
                </div>

                <span className="rounded-md bg-rose-500/10 px-2 py-1 text-[10px] font-semibold text-rose-300">
                  {formatCount(incident.recurrenceCount || 0)} {t.recurrence}
                </span>
              </button>
            ))}
          </div>
        ) : (
          <p className="py-3 text-xs text-slate-500">{t.noRecurring}</p>
        )}
      </section>

      <div className="flex items-start gap-2.5 rounded-xl border border-slate-800/80 bg-[#13161b] px-4 py-3 text-[11px] text-slate-400">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
        <span>
          <strong className="text-slate-200">{t.dataNote}</strong>{' '}
          {t.disclaimer}
        </span>
      </div>
    </div>
  );
}

function MetricCard({ label, value, suffix, icon, color }) {
  const colors = {
    rose: 'bg-rose-500/15 text-rose-400',
    amber: 'bg-amber-500/15 text-amber-400',
    cyan: 'bg-cyan-500/15 text-cyan-400',
    red: 'bg-rose-500/20 text-rose-400',
    emerald: 'bg-emerald-500/15 text-emerald-400',
  };

  return (
    <div className="rounded-xl border border-slate-800/90 bg-[#151920] p-4 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-slate-400">{label}</span>
        <span
          className={`flex h-6 w-6 items-center justify-center rounded-md ${
            colors[color] || colors.rose
          }`}
        >
          {icon}
        </span>
      </div>
      <div className="mt-3">
        <span className="text-2xl font-bold text-white">{value}</span>
        <p className="mt-1 text-[11px] text-slate-500">{suffix}</p>
      </div>
    </div>
  );
}

function SummaryCard({ title, value, detail, icon }) {
  return (
    <div className="rounded-xl border border-slate-800/90 bg-[#151920] p-4 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-slate-400">{title}</span>
        {icon}
      </div>
      <div className="mt-3 text-xl font-bold text-white">{value}</div>
      <p className="mt-1 text-[11px] text-slate-500">{detail}</p>
    </div>
  );
}

function MiniStat({ label, value, color }) {
  return (
    <div className="rounded-md bg-slate-800/50 px-2 py-2">
      <div className={`text-base font-bold ${color}`}>{value}</div>
      <div className="mt-0.5 text-[10px] text-slate-500">{label}</div>
    </div>
  );
}
