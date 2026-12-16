import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  Camera,
  CheckCircle2,
  FileText,
  MapPin,
  ShieldAlert,
  Wrench,
} from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import { SAMPLE_PHOTOS } from '../data/initialIncidents';

export default function IncidentDetail({
  incident,
  onBack,
  onLogRepair,
  onLogRecurrence,
}) {
  const [lang, setLang] = useState('EN');
  const [actionMode, setActionMode] = useState('REPAIR');
  const [crewOrActor, setCrewOrActor] = useState(
    `${incident?.municipality || 'PMC'} Road Maintenance Unit`
  );
  const [notes, setNotes] = useState('');
  const [photoChoice, setPhotoChoice] = useState(SAMPLE_PHOTOS.asphalt_repair);

  if (!incident) return null;

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setPhotoChoice(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleActionSubmit = (e) => {
    e.preventDefault();
    if (actionMode === 'REPAIR') {
      onLogRepair(incident.id, {
        actor:
          crewOrActor.trim() || `${incident.municipality} Maintenance Crew`,
        notes:
          notes.trim() ||
          'Surface restored and compacted. Photographic repair proof logged.',
        photoUrl: photoChoice,
      });
    } else {
      onLogRecurrence(incident.id, {
        actor: crewOrActor.trim() || 'Citizen Field Verification',
        notes:
          notes.trim() ||
          'Damage reappeared at exact repaired coordinates. Linked to permanent history.',
        photoUrl: photoChoice,
      });
    }
    setNotes('');
  };

  return (
    <div className="space-y-5">
      <button
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Pune & PCMC Live Map
      </button>

      <div className="rounded-xl border border-slate-800/90 bg-[#151920] p-6 shadow-lg">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-800 pb-5 md:flex-row md:items-start">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="rounded-md bg-sky-500/15 px-2.5 py-1 text-xs font-bold text-sky-300 ring-1 ring-sky-500/30">
                {incident.municipality}
              </span>
              <span className="rounded-md bg-slate-900 px-3 py-1 font-mono text-sm font-bold text-amber-400 ring-1 ring-slate-700">
                {incident.id}
              </span>
              <span className="rounded-md bg-slate-800 px-2.5 py-1 text-xs font-semibold text-slate-300">
                {incident.category}
              </span>
              <StatusBadge
                status={incident.status}
                recurrenceCount={incident.recurrenceCount}
              />
            </div>
            <h1 className="mt-3 text-xl font-bold text-white">
              {incident.location}
            </h1>
            <div className="mt-1.5 flex flex-wrap items-center gap-4 text-xs text-slate-400">
              <span className="flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-slate-500" />
                {incident.zone} ({incident.coords})
              </span>
              <span className="flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5 text-slate-500" />
                Permanent ID Minted: {incident.createdAt}
              </span>
            </div>
          </div>

          <div className="flex gap-3">
            <div className="rounded-lg border border-slate-800 bg-[#101318] px-4 py-2 text-center">
              <div className="text-lg font-bold text-white">
                {incident.repairCount}
              </div>
              <div className="text-[11px] text-slate-400">Repairs</div>
            </div>
            <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-2 text-center">
              <div className="text-lg font-bold text-rose-400">
                {incident.recurrenceCount}
              </div>
              <div className="text-[11px] text-rose-300">Recurrences</div>
            </div>
          </div>
        </div>

        <div
          className={`mt-4 flex items-start justify-between gap-3 rounded-lg p-3.5 text-xs ${
            incident.recurrenceCount > 0
              ? 'border border-rose-500/30 bg-rose-500/10 text-rose-200'
              : 'border border-slate-800 bg-[#101318] text-slate-300'
          }`}
        >
          <div className="flex items-start gap-3">
            <ShieldAlert
              className={`mt-0.5 h-4 w-4 shrink-0 ${
                incident.recurrenceCount > 0 ? 'text-rose-400' : 'text-amber-400'
              }`}
            />
            <div>
              {lang === 'EN' ? (
                <>
                  <span className="font-bold">
                    Spring AI Infrastructure Audit:{' '}
                  </span>
                  {incident.insightFlag}
                </>
              ) : (
                <>
                  <span className="font-bold">
                    मराठी नागरी लेखापरीक्षण ({incident.municipality}):{' '}
                  </span>
                  {incident.recurrenceCount > 0
                    ? `या ठिकाणी दुरुस्तीनंतर पुन्हा ${incident.recurrenceCount} वेळा बिघाड नोंदवला गेला आहे — कंत्राटदार कामाची तपासणी आवश्यक.`
                    : 'या मालमत्तेचा कायमस्वरूपी डिजिटल इतिहास नोंदवला गेला आहे.'}
                </>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setLang(lang === 'EN' ? 'MR' : 'EN')}
            className="shrink-0 rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] font-bold text-amber-400 transition hover:border-amber-400"
          >
            {lang === 'EN' ? 'मराठी' : 'English'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">
            Chronological Evidence Timeline ({incident.timeline.length} Events)
          </h2>

          <div className="relative ml-3 space-y-5 border-l-2 border-slate-800 pl-6">
            {incident.timeline.map((event) => {
              const isRepair = event.type === 'REPAIR';
              const isRecurrence = event.type === 'RECURRENCE';

              return (
                <div key={event.eventId} className="relative">
                  <span
                    className={`absolute -left-[33px] top-1 flex h-6 w-6 items-center justify-center rounded-full ring-4 ring-[#0e1013] ${
                      isRepair
                        ? 'bg-emerald-500 text-slate-950'
                        : isRecurrence
                        ? 'bg-rose-500 text-white'
                        : 'bg-amber-400 text-slate-950'
                    }`}
                  >
                    {isRepair ? (
                      <Wrench className="h-3 w-3" />
                    ) : isRecurrence ? (
                      <AlertTriangle className="h-3 w-3" />
                    ) : (
                      <FileText className="h-3 w-3" />
                    )}
                  </span>

                  <div
                    className={`rounded-xl border bg-[#151920] p-4 ${
                      isRecurrence
                        ? 'border-rose-500/30'
                        : isRepair
                        ? 'border-emerald-500/30'
                        : 'border-slate-800'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                          isRepair
                            ? 'bg-emerald-500/15 text-emerald-400'
                            : isRecurrence
                            ? 'bg-rose-500/15 text-rose-400'
                            : 'bg-amber-500/15 text-amber-400'
                        }`}
                      >
                        {event.type}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {event.date} • {event.actor}
                      </span>
                    </div>

                    <h3 className="mt-2 text-sm font-bold text-white">
                      {event.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-300">
                      {event.notes}
                    </p>

                    {event.photoUrl && (
                      <img
                        src={event.photoUrl}
                        alt={event.title}
                        className="mt-3 h-40 w-full rounded-lg border border-slate-800 object-cover sm:w-64"
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">
            Update Asset Lifecycle
          </h2>

          <div className="rounded-xl border border-slate-800/90 bg-[#151920] p-5 shadow-lg">
            <div className="grid grid-cols-2 gap-1.5 rounded-lg bg-[#101318] p-1">
              <button
                type="button"
                onClick={() => {
                  setActionMode('REPAIR');
                  setCrewOrActor(`${incident.municipality} Maintenance Unit`);
                  setPhotoChoice(SAMPLE_PHOTOS.asphalt_repair);
                }}
                className={`rounded-md py-2 text-xs font-bold transition ${
                  actionMode === 'REPAIR'
                    ? 'bg-emerald-500 text-slate-950'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                + Record Repair
              </button>
              <button
                type="button"
                onClick={() => {
                  setActionMode('RECURRENCE');
                  setCrewOrActor('Citizen Field Verification');
                  setPhotoChoice(SAMPLE_PHOTOS.pothole_damage);
                }}
                className={`rounded-md py-2 text-xs font-bold transition ${
                  actionMode === 'RECURRENCE'
                    ? 'bg-rose-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                + Flag Recurrence
              </button>
            </div>

            <form onSubmit={handleActionSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300">
                  {actionMode === 'REPAIR'
                    ? 'Maintenance Division / Contractor'
                    : 'Reporting Source'}
                </label>
                <input
                  type="text"
                  value={crewOrActor}
                  onChange={(e) => setCrewOrActor(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-800 bg-[#101318] px-3 py-2 text-xs text-white focus:border-slate-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300">
                  {actionMode === 'REPAIR'
                    ? 'Repair Method & Material Notes'
                    : 'Failure Observation Notes'}
                </label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={
                    actionMode === 'REPAIR'
                      ? 'e.g., Hot-mix bitumen applied, edges sealed, work order #WO-9402...'
                      : 'e.g., Patch broke apart again after heavy monsoon traffic...'
                  }
                  className="mt-1 w-full rounded-lg border border-slate-800 bg-[#101318] p-2.5 text-xs text-white placeholder-slate-500 focus:border-slate-600 focus:outline-none"
                />
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-semibold text-slate-300">
                    Verification Photo Evidence
                  </label>
                  <label className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-semibold text-amber-400 hover:underline">
                    <Camera className="h-3 w-3" />
                    Upload Photo
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />
                  </label>
                </div>
                <img
                  src={photoChoice}
                  alt="Verification evidence"
                  className="mt-1.5 h-24 w-full rounded-lg border border-slate-800 object-cover"
                />
              </div>

              <button
                type="submit"
                className={`flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-bold transition ${
                  actionMode === 'REPAIR'
                    ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                    : 'bg-rose-600 text-white hover:bg-rose-500'
                }`}
              >
                {actionMode === 'REPAIR' ? (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    Append Repair Proof to {incident.id}
                  </>
                ) : (
                  <>
                    <AlertTriangle className="h-4 w-4" />
                    Flag Repeat Failure on {incident.id}
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}