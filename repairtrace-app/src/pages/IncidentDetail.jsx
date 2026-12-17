
import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ImagePlus,
  MapPin,
  RefreshCw,
  ShieldCheck,
  Upload,
  Wrench,
  X,
} from 'lucide-react';
import StatusBadge from '../components/StatusBadge';

const translations = {
  en: {
    back: 'Back to dashboard',
    details: 'Asset details',
    timeline: 'Lifecycle audit timeline',
    repair: 'Record repair',
    recurrence: 'Report recurrence',
    verification: 'Independent verification',
    pending: 'Pending verification',
    verified: 'Verified',
    open: 'Open',
    repaired: 'Repaired',
    recurring: 'Recurring',
    assetId: 'Permanent Asset ID',
    municipality: 'Municipality',
    category: 'Category',
    location: 'Location',
    zone: 'Zone',
    status: 'Current status',
    repairs: 'Repairs recorded',
    recurrences: 'Recurrences',
    description: 'Description',
    actor: 'Your name / team',
    actorPlaceholder: 'Enter responsible person or team',
    notes: 'Work notes',
    notesPlaceholder: 'Describe the work performed or issue observed...',
    beforePhoto: 'Before repair photo',
    afterPhoto: 'After repair photo',
    verificationPhoto: 'Verification photo',
    upload: 'Upload photo',
    changePhoto: 'Change photo',
    submitRepair: 'Save repair evidence',
    submitRecurrence: 'Report recurrence',
    submitVerification: 'Verify repair',
    verificationNotes: 'Verification notes',
    verificationPlaceholder: 'Describe what you independently checked...',
    verifier: 'Verifier name / team',
    verifierPlaceholder: 'Enter independent verifier',
    noTimeline: 'No lifecycle events recorded yet.',
    report: 'Incident reported',
    repairEvent: 'Repair recorded',
    recurrenceEvent: 'Recurrence reported',
    verificationEvent: 'Repair verified',
    photoRequired: 'Please upload the required photo.',
    actorRequired: 'Please enter a name or team.',
    independent: 'The person who recorded the repair cannot verify their own work.',
    repairInfo: 'Recording a repair does not automatically mark an asset as repaired. Independent verification is required.',
    verifyInfo: 'Verification requires a separate person or team and a verification photo.',
    recurrenceInfo: 'Report the issue if it has returned after an earlier repair.',
    noIncident: 'Incident not found.',
    saving: 'Saving...',
    cancel: 'Cancel',
    close: 'Close',
    evidence: 'Evidence',
    by: 'By',
    verifiedBy: 'Verified by',
    verifiedAt: 'Verified at',
    noPhoto: 'No photo attached',
    verificationStatus: 'Verification status',
    repairCount: 'Repair count',
    recurrenceCount: 'Recurrence count',
    insight: 'Operational insight',
    selectPhoto: 'Select an image file up to 10 MB.',
    invalidPhoto: 'Please select an image smaller than 10 MB.',
    invalidType: 'Please select a valid image file.',
    notesRequired: 'Please enter notes.',
  },
  mr: {
    back: 'डॅशबोर्डवर परत जा',
    details: 'मालमत्तेचा तपशील',
    timeline: 'जीवनचक्र ऑडिट टाइमलाइन',
    repair: 'दुरुस्ती नोंदवा',
    recurrence: 'पुन्हा समस्या नोंदवा',
    verification: 'स्वतंत्र पडताळणी',
    pending: 'पडताळणी प्रलंबित',
    verified: 'पडताळणी पूर्ण',
    open: 'उघडे',
    repaired: 'दुरुस्त',
    recurring: 'पुन्हा उद्भवलेली',
    assetId: 'कायमस्वरूपी मालमत्ता आयडी',
    municipality: 'महानगरपालिका',
    category: 'प्रकार',
    location: 'ठिकाण',
    zone: 'विभाग',
    status: 'सध्याची स्थिती',
    repairs: 'नोंदवलेल्या दुरुस्त्या',
    recurrences: 'पुन्हा उद्भवलेल्या समस्या',
    description: 'वर्णन',
    actor: 'तुमचे नाव / टीम',
    actorPlaceholder: 'जबाबदार व्यक्ती किंवा टीमचे नाव',
    notes: 'कामाची नोंद',
    notesPlaceholder: 'केलेल्या कामाचे किंवा आढळलेल्या समस्येचे वर्णन करा...',
    beforePhoto: 'दुरुस्तीपूर्वीचा फोटो',
    afterPhoto: 'दुरुस्तीनंतरचा फोटो',
    verificationPhoto: 'पडताळणीचा फोटो',
    upload: 'फोटो अपलोड करा',
    changePhoto: 'फोटो बदला',
    submitRepair: 'दुरुस्तीचा पुरावा जतन करा',
    submitRecurrence: 'पुन्हा समस्या नोंदवा',
    submitVerification: 'दुरुस्तीची पडताळणी करा',
    verificationNotes: 'पडताळणीची नोंद',
    verificationPlaceholder: 'स्वतंत्रपणे काय तपासले ते लिहा...',
    verifier: 'पडताळणी करणाऱ्याचे नाव / टीम',
    verifierPlaceholder: 'स्वतंत्र पडताळणी करणाऱ्याचे नाव',
    noTimeline: 'अद्याप कोणतीही जीवनचक्र नोंद नाही.',
    report: 'समस्या नोंदवली',
    repairEvent: 'दुरुस्ती नोंदवली',
    recurrenceEvent: 'समस्या पुन्हा नोंदवली',
    verificationEvent: 'दुरुस्तीची पडताळणी झाली',
    photoRequired: 'कृपया आवश्यक फोटो अपलोड करा.',
    actorRequired: 'कृपया नाव किंवा टीमचे नाव लिहा.',
    independent: 'दुरुस्ती नोंदवणारी व्यक्ती स्वतःच्या कामाची पडताळणी करू शकत नाही.',
    repairInfo: 'दुरुस्ती नोंदवल्याने मालमत्ता आपोआप दुरुस्त घोषित होत नाही. स्वतंत्र पडताळणी आवश्यक आहे.',
    verifyInfo: 'पडताळणीसाठी वेगळी व्यक्ती किंवा टीम आणि पडताळणीचा फोटो आवश्यक आहे.',
    recurrenceInfo: 'पूर्वीच्या दुरुस्तीनंतर समस्या पुन्हा उद्भवल्यास ती नोंदवा.',
    noIncident: 'समस्या सापडली नाही.',
    saving: 'जतन करत आहे...',
    cancel: 'रद्द करा',
    close: 'बंद करा',
    evidence: 'पुरावा',
    by: 'नोंदवणारे',
    verifiedBy: 'पडताळणी करणारे',
    verifiedAt: 'पडताळणीची वेळ',
    noPhoto: 'फोटो जोडलेला नाही',
    verificationStatus: 'पडताळणी स्थिती',
    repairCount: 'दुरुस्ती संख्या',
    recurrenceCount: 'पुनरावृत्ती संख्या',
    insight: 'कार्यवाहीविषयक निरीक्षण',
    selectPhoto: '१० MB पर्यंतची प्रतिमा निवडा.',
    invalidPhoto: 'कृपया १० MB पेक्षा लहान प्रतिमा निवडा.',
    invalidType: 'कृपया योग्य प्रतिमा फाइल निवडा.',
    notesRequired: 'कृपया नोंद लिहा.',
  },
};

const formatDate = (value) => {
  if (!value) return '—';

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleString();
};

const eventLabel = (event, t) => {
  switch (event?.type) {
    case 'REPORT':
      return t.report;
    case 'REPAIR':
      return t.repairEvent;
    case 'RECURRENCE':
      return t.recurrenceEvent;
    case 'VERIFICATION':
      return t.verificationEvent;
    default:
      return event?.title || 'Lifecycle event';
  }
};

export default function IncidentDetail({
  incident,
  onBack,
  onLogRepair,
  onLogRecurrence,
  onVerifyRepair,
  language = 'en',
}) {
  const t = translations[language] || translations.en;

  const [activeAction, setActiveAction] = useState(null);
  const [actor, setActor] = useState('');
  const [notes, setNotes] = useState('');
  const [beforePhotoUrl, setBeforePhotoUrl] = useState('');
  const [afterPhotoUrl, setAfterPhotoUrl] = useState('');
  const [recurrencePhotoUrl, setRecurrencePhotoUrl] = useState('');
  const [verificationPhotoUrl, setVerificationPhotoUrl] = useState('');
  const [verificationActor, setVerificationActor] = useState('');
  const [verificationNotes, setVerificationNotes] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setActiveAction(null);
    setActor('');
    setNotes('');
    setBeforePhotoUrl('');
    setAfterPhotoUrl('');
    setRecurrencePhotoUrl('');
    setVerificationPhotoUrl('');
    setVerificationActor('');
    setVerificationNotes('');
    setError('');
    setSaving(false);
  }, [incident?.id]);

  const timeline = useMemo(() => {
    return [...(incident?.timeline || [])].sort((a, b) => {
      const aDate = new Date(a?.date || 0).getTime();
      const bDate = new Date(b?.date || 0).getTime();
      return aDate - bDate;
    });
  }, [incident?.timeline]);

  const pendingRepairs = useMemo(() => {
    return timeline.filter(
      (event) =>
        event?.type === 'REPAIR' &&
        event?.eventId &&
        event?.verificationStatus !== 'VERIFIED'
    );
  }, [timeline]);

  const uploadPhoto = (file, setter) => {
    setError('');

    if (!file) return;

    if (!file.type?.startsWith('image/')) {
      setError(t.invalidType);
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError(t.invalidPhoto);
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      setter(String(reader.result || ''));
    };

    reader.onerror = () => {
      setError(t.invalidPhoto);
    };

    reader.readAsDataURL(file);
  };

  const resetAction = () => {
    setActiveAction(null);
    setActor('');
    setNotes('');
    setBeforePhotoUrl('');
    setAfterPhotoUrl('');
    setRecurrencePhotoUrl('');
    setVerificationPhotoUrl('');
    setVerificationActor('');
    setVerificationNotes('');
    setError('');
  };

  const handleRepairSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!actor.trim()) {
      setError(t.actorRequired);
      return;
    }

    if (!notes.trim()) {
      setError(t.notesRequired);
      return;
    }

    if (!beforePhotoUrl && !afterPhotoUrl) {
      setError(t.photoRequired);
      return;
    }

    setSaving(true);

    try {
      await onLogRepair?.(incident.id, {
        actor: actor.trim(),
        notes: notes.trim(),
        photoUrl: afterPhotoUrl || beforePhotoUrl,
        beforePhotoUrl,
        afterPhotoUrl,
      });

      resetAction();
    } catch (err) {
      setError(err?.message || 'Could not save repair evidence.');
    } finally {
      setSaving(false);
    }
  };

  const handleRecurrenceSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!actor.trim()) {
      setError(t.actorRequired);
      return;
    }

    if (!notes.trim()) {
      setError(t.notesRequired);
      return;
    }

    setSaving(true);

    try {
      await onLogRecurrence?.(incident.id, {
        actor: actor.trim(),
        notes: notes.trim(),
        photoUrl: recurrencePhotoUrl,
      });

      resetAction();
    } catch (err) {
      setError(err?.message || 'Could not record recurrence.');
    } finally {
      setSaving(false);
    }
  };

  const handleVerificationSubmit = async (event, repairEvent) => {
    event.preventDefault();
    setError('');

    if (!verificationActor.trim()) {
      setError(t.actorRequired);
      return;
    }

    if (!verificationNotes.trim()) {
      setError(t.notesRequired);
      return;
    }

    if (!verificationPhotoUrl) {
      setError(t.photoRequired);
      return;
    }

    if (
      repairEvent?.actor?.trim().toLowerCase() ===
      verificationActor.trim().toLowerCase()
    ) {
      setError(t.independent);
      return;
    }

    setSaving(true);

    try {
      await onVerifyRepair?.(
        incident.id,
        repairEvent.eventId,
        {
          actor: verificationActor.trim(),
          notes: verificationNotes.trim(),
          photoUrl: verificationPhotoUrl,
        }
      );

      resetAction();
    } catch (err) {
      setError(err?.message || 'Could not verify repair.');
    } finally {
      setSaving(false);
    }
  };

  const PhotoUpload = ({ label, value, setter }) => (
    <div className="space-y-2">
      <label className="block text-xs font-semibold text-slate-300">
        {label}
      </label>

      {value ? (
        <div className="relative overflow-hidden rounded-xl border border-slate-700">
          <img
            src={value}
            alt={label}
            className="h-40 w-full object-cover"
          />
          <button
            type="button"
            onClick={() => setter('')}
            className="absolute right-2 top-2 rounded-lg bg-black/70 p-2 text-white hover:bg-black"
            aria-label={t.close}
          >
            <X size={15} />
          </button>
        </div>
      ) : (
        <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-600 bg-slate-900/60 px-4 py-6 text-center transition hover:border-cyan-500">
          <ImagePlus size={22} className="text-cyan-400" />
          <span className="text-xs font-medium text-slate-300">
            {t.upload}
          </span>
          <span className="text-[10px] text-slate-500">
            {t.selectPhoto}
          </span>
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(event) =>
              uploadPhoto(event.target.files?.[0], setter)
            }
          />
        </label>
      )}
    </div>
  );

  if (!incident) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-[#15191f] p-8 text-center text-slate-400">
        {t.noIncident}
      </div>
    );
  }

  const status = incident.status || 'Open';

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-400 transition hover:text-white"
      >
        <ArrowLeft size={16} />
        {t.back}
      </button>

      <section className="rounded-2xl border border-slate-800 bg-[#15191f] p-5">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
          <div>
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <span className="rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-1 font-mono text-xs font-bold text-cyan-300">
                {incident.id}
              </span>
              <StatusBadge status={status} />
            </div>

            <h1 className="text-xl font-bold text-white">
              {incident.title || incident.category || t.details}
            </h1>

            <p className="mt-2 flex items-center gap-2 text-sm text-slate-400">
              <MapPin size={15} />
              {incident.location || '—'}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setActiveAction('repair');
                setError('');
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-cyan-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-cyan-500"
            >
              <Wrench size={15} />
              {t.repair}
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveAction('recurrence');
                setError('');
              }}
              className="inline-flex items-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-2.5 text-xs font-bold text-amber-300 transition hover:bg-amber-500/20"
            >
              <RefreshCw size={15} />
              {t.recurrence}
            </button>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">
          {[
            [t.municipality, incident.municipality || '—'],
            [t.category, incident.category || '—'],
            [t.zone, incident.zone || '—'],
            [t.status, status],
            [t.repairCount, incident.repairCount ?? 0],
            [t.recurrenceCount, incident.recurrenceCount ?? 0],
            [t.assetId, incident.id],
            [t.verificationStatus, pendingRepairs.length ? t.pending : t.verified],
          ].map(([label, value]) => (
            <div
              key={label}
              className="rounded-xl border border-slate-800 bg-[#101419] p-3"
            >
              <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                {label}
              </p>
              <p className="mt-1 break-words text-sm font-semibold text-slate-200">
                {String(value)}
              </p>
            </div>
          ))}
        </div>

        {incident.description && (
          <div className="mt-4 rounded-xl border border-slate-800 bg-[#101419] p-4">
            <p className="mb-1 text-xs font-bold text-slate-400">
              {t.description}
            </p>
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-300">
              {incident.description}
            </p>
          </div>
        )}

        {incident.insightFlag && (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-500/20 bg-amber-500/5 p-3">
            <AlertTriangle size={16} className="mt-0.5 shrink-0 text-amber-400" />
            <div>
              <p className="text-xs font-bold text-amber-300">{t.insight}</p>
              <p className="mt-1 text-xs text-slate-400">
                {incident.insightFlag}
              </p>
            </div>
          </div>
        )}
      </section>

      {activeAction === 'repair' && (
        <form
          onSubmit={handleRepairSubmit}
          className="space-y-4 rounded-2xl border border-cyan-500/20 bg-[#15191f] p-5"
        >
          <div>
            <h2 className="text-base font-bold text-white">{t.repair}</h2>
            <p className="mt-1 text-xs text-amber-300">{t.repairInfo}</p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-xs font-semibold text-slate-300">
                {t.actor}
              </label>
              <input
                required
                value={actor}
                onChange={(event) => setActor(event.target.value)}
                placeholder={t.actorPlaceholder}
                className="w-full rounded-xl border border-slate-700 bg-[#101419] px-3 py-3 text-sm text-white outline-none focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold text-slate-300">
                {t.notes}
              </label>
              <textarea
                required
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                placeholder={t.notesPlaceholder}
                rows={3}
                className="w-full rounded-xl border border-slate-700 bg-[#101419] px-3 py-3 text-sm text-white outline-none focus:border-cyan-500"
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <PhotoUpload
              label={t.beforePhoto}
              value={beforePhotoUrl}
              setter={setBeforePhotoUrl}
            />
            <PhotoUpload
              label={t.afterPhoto}
              value={afterPhotoUrl}
              setter={setAfterPhotoUrl}
            />
          </div>

          {error && <p className="text-xs text-rose-400">{error}</p>}

          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-cyan-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-cyan-500 disabled:opacity-50"
            >
              {saving ? t.saving : t.submitRepair}
            </button>
            <button
              type="button"
              onClick={resetAction}
              className="rounded-xl border border-slate-700 px-5 py-2.5 text-xs font-semibold text-slate-300 hover:bg-slate-800"
            >
              {t.cancel}
            </button>
          </div>
        </form>
      )}

      {activeAction === 'recurrence' && (
        <form
          onSubmit={handleRecurrenceSubmit}
          className="space-y-4 rounded-2xl border border-amber-500/20 bg-[#15191f] p-5"
        >
          <div>
            <h2 className="text-base font-bold text-white">{t.recurrence}</h2>
            <p className="mt-1 text-xs text-slate-400">{t.recurrenceInfo}</p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-xs font-semibold text-slate-300">
                {t.actor}
              </label>
              <input
                required
                value={actor}
                onChange={(event) => setActor(event.target.value)}
                placeholder={t.actorPlaceholder}
                className="w-full rounded-xl border border-slate-700 bg-[#101419] px-3 py-3 text-sm text-white outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold text-slate-300">
                {t.notes}
              </label>
              <textarea
                required
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                placeholder={t.notesPlaceholder}
                rows={3}
                className="w-full rounded-xl border border-slate-700 bg-[#101419] px-3 py-3 text-sm text-white outline-none focus:border-amber-500"
              />
            </div>
          </div>

          <PhotoUpload
            label={t.evidence}
            value={recurrencePhotoUrl}
            setter={setRecurrencePhotoUrl}
          />

          {error && <p className="text-xs text-rose-400">{error}</p>}

          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-amber-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-amber-500 disabled:opacity-50"
            >
              {saving ? t.saving : t.submitRecurrence}
            </button>
            <button
              type="button"
              onClick={resetAction}
              className="rounded-xl border border-slate-700 px-5 py-2.5 text-xs font-semibold text-slate-300 hover:bg-slate-800"
            >
              {t.cancel}
            </button>
          </div>
        </form>
      )}

      {activeAction?.startsWith('verify:') && (
        <form
          onSubmit={(event) =>
            handleVerificationSubmit(
              event,
              pendingRepairs.find((item) => item.eventId === activeAction.slice(7))
            )
          }
          className="space-y-4 rounded-2xl border border-emerald-500/20 bg-[#15191f] p-5"
        >
          <div>
            <h2 className="text-base font-bold text-white">{t.verification}</h2>
            <p className="mt-1 text-xs text-emerald-300">{t.verifyInfo}</p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-xs font-semibold text-slate-300">
                {t.verifier}
              </label>
              <input
                required
                value={verificationActor}
                onChange={(event) => setVerificationActor(event.target.value)}
                placeholder={t.verifierPlaceholder}
                className="w-full rounded-xl border border-slate-700 bg-[#101419] px-3 py-3 text-sm text-white outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold text-slate-300">
                {t.verificationNotes}
              </label>
              <textarea
                required
                value={verificationNotes}
                onChange={(event) => setVerificationNotes(event.target.value)}
                placeholder={t.verificationPlaceholder}
                rows={3}
                className="w-full rounded-xl border border-slate-700 bg-[#101419] px-3 py-3 text-sm text-white outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <PhotoUpload
            label={t.verificationPhoto}
            value={verificationPhotoUrl}
            setter={setVerificationPhotoUrl}
          />

          {error && <p className="text-xs text-rose-400">{error}</p>}

          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-500 disabled:opacity-50"
            >
              {saving ? t.saving : t.submitVerification}
            </button>
            <button
              type="button"
              onClick={resetAction}
              className="rounded-xl border border-slate-700 px-5 py-2.5 text-xs font-semibold text-slate-300 hover:bg-slate-800"
            >
              {t.cancel}
            </button>
          </div>
        </form>
      )}

      {pendingRepairs.length > 0 && (
        <section className="rounded-2xl border border-amber-500/20 bg-[#15191f] p-5">
          <div className="mb-3 flex items-center gap-2">
            <ShieldCheck size={18} className="text-amber-400" />
            <h2 className="text-sm font-bold text-white">{t.verification}</h2>
          </div>

          <div className="space-y-3">
            {pendingRepairs.map((repair) => (
              <div
                key={repair.eventId}
                className="flex flex-col justify-between gap-3 rounded-xl border border-slate-800 bg-[#101419] p-4 md:flex-row md:items-center"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-200">
                    {repair.title || t.repairEvent}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {t.by}: {repair.actor || '—'} · {formatDate(repair.date)}
                  </p>
                  <p className="mt-1 text-xs text-amber-300">{t.pending}</p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setActiveAction(`verify:${repair.eventId}`);
                    setError('');
                  }}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs font-bold text-emerald-300 hover:bg-emerald-500/20"
                >
                  <ShieldCheck size={15} />
                  {t.verification}
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="rounded-2xl border border-slate-800 bg-[#15191f] p-5">
        <div className="mb-5 flex items-center gap-2">
          <Clock size={18} className="text-cyan-400" />
          <h2 className="text-base font-bold text-white">{t.timeline}</h2>
        </div>

        {timeline.length === 0 ? (
          <p className="text-sm text-slate-500">{t.noTimeline}</p>
        ) : (
          <div className="space-y-0">
            {timeline.map((event, index) => (
              <div key={event.eventId || `${event.type}-${index}`} className="relative flex gap-4 pb-6 last:pb-0">
                <div className="relative flex w-5 shrink-0 justify-center">
                  <span className="absolute top-5 h-full w-px bg-slate-700 last:hidden" />
                  <span className="z-10 mt-1 h-3 w-3 rounded-full border-2 border-cyan-400 bg-[#15191f]" />
                </div>

                <div className="min-w-0 flex-1 rounded-xl border border-slate-800 bg-[#101419] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-bold text-slate-200">
                      {eventLabel(event, t)}
                    </p>
                    <span className="text-[10px] text-slate-500">
                      {formatDate(event.date)}
                    </span>
                  </div>

                  {event.notes && (
                    <p className="mt-2 whitespace-pre-wrap text-xs leading-relaxed text-slate-400">
                      {event.notes}
                    </p>
                  )}

                  {event.actor && (
                    <p className="mt-2 text-[11px] text-slate-500">
                      {t.by}: {event.actor}
                    </p>
                  )}

                  {event.type === 'REPAIR' && (
                    <div className="mt-3 space-y-2">
                      <span className={`inline-flex rounded-lg px-2 py-1 text-[10px] font-bold ${
                        event.verificationStatus === 'VERIFIED'
                          ? 'bg-emerald-500/10 text-emerald-300'
                          : 'bg-amber-500/10 text-amber-300'
                      }`}>
                        {event.verificationStatus === 'VERIFIED' ? t.verified : t.pending}
                      </span>

                      <div className="grid gap-3 sm:grid-cols-2">
                        {event.beforePhotoUrl && (
                          <div>
                            <p className="mb-1 text-[10px] text-slate-500">{t.beforePhoto}</p>
                            <img src={event.beforePhotoUrl} alt={t.beforePhoto} className="h-32 w-full rounded-lg object-cover" />
                          </div>
                        )}
                        {event.afterPhotoUrl && (
                          <div>
                            <p className="mb-1 text-[10px] text-slate-500">{t.afterPhoto}</p>
                            <img src={event.afterPhotoUrl} alt={t.afterPhoto} className="h-32 w-full rounded-lg object-cover" />
                          </div>
                        )}
                      </div>

                      {event.verificationStatus === 'VERIFIED' && (
                        <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-3">
                          <p className="text-xs font-bold text-emerald-300">
                            <CheckCircle2 size={13} className="mr-1 inline" />
                            {t.verified}
                          </p>
                          <p className="mt-1 text-[11px] text-slate-400">
                            {t.verifiedBy}: {event.verifiedBy || '—'}
                          </p>
                          <p className="mt-1 text-[11px] text-slate-400">
                            {t.verifiedAt}: {formatDate(event.verifiedAt)}
                          </p>
                          {event.verificationNotes && (
                            <p className="mt-2 text-xs text-slate-300">
                              {event.verificationNotes}
                            </p>
                          )}
                          {event.verificationPhotoUrl && (
                            <img
                              src={event.verificationPhotoUrl}
                              alt={t.verificationPhoto}
                              className="mt-3 h-32 w-full rounded-lg object-cover"
                            />
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {event.type !== 'REPAIR' && event.photoUrl && (
                    <img
                      src={event.photoUrl}
                      alt={t.evidence}
                      className="mt-3 h-32 w-full rounded-lg object-cover"
                    />
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
