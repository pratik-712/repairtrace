
import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Link2,
  MapPin,
  Send,
  Sparkles,
  Zap,
} from 'lucide-react';
import { PRESET_LOCATIONS, SAMPLE_PHOTOS } from '../data/initialIncidents';

const MATCH_RADIUS_METERS = 40;
const MAX_IMAGE_SIZE = 10 * 1024 * 1024;

function haversineMeters(lat1, lon1, lat2, lon2) {
  if (![lat1, lon1, lat2, lon2].every(Number.isFinite)) {
    return Infinity;
  }

  const R = 6371000;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) ** 2;

  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function normalize(value) {
  return String(value || '').trim().toLowerCase();
}

export default function ReportForm({
  incidents = [],
  onSubmitReport,
  language = 'en',
}) {
  const mr = language === 'mr';

  const [category, setCategory] = useState('Road Surface');
  const [selectedPreset, setSelectedPreset] = useState(
    PRESET_LOCATIONS[0]?.label || ''
  );
  const [customLocation, setCustomLocation] = useState('');
  const [customMunicipality, setCustomMunicipality] = useState('PMC');
  const [useCustomLocation, setUseCustomLocation] = useState(false);
  const [description, setDescription] = useState('');
  const [photoPreview, setPhotoPreview] = useState(
    SAMPLE_PHOTOS.pothole_damage
  );
  const [uploadError, setUploadError] = useState('');

  const activeLocation = useCustomLocation
    ? customLocation.trim()
    : selectedPreset;

  const presetObj = !useCustomLocation
    ? PRESET_LOCATIONS.find((p) => p.label === selectedPreset)
    : null;

  const municipality = presetObj
    ? presetObj.municipality
    : customMunicipality;

  // Mirror backend matching: same municipality + category,
  // exact location first, then nearest valid GPS match within 40m.
  const matchedIncident = useMemo(() => {
    if (!activeLocation) return null;

    const candidates = incidents.filter(
      (incident) =>
        normalize(incident.municipality) === normalize(municipality) &&
        normalize(incident.category) === normalize(category)
    );

    const exactMatches = candidates.filter(
      (incident) => normalize(incident.location) === normalize(activeLocation)
    );

    if (exactMatches.length > 0) {
      if (!presetObj) return exactMatches[0];

      return exactMatches
        .map((incident) => ({
          incident,
          distance: haversineMeters(
            presetObj.lat,
            presetObj.lng,
            Number(incident.lat),
            Number(incident.lng)
          ),
        }))
        .sort((a, b) => a.distance - b.distance)[0].incident;
    }

    if (!presetObj) return null;

    return candidates
      .map((incident) => ({
        incident,
        distance: haversineMeters(
          presetObj.lat,
          presetObj.lng,
          Number(incident.lat),
          Number(incident.lng)
        ),
      }))
      .filter((item) => item.distance <= MATCH_RADIUS_METERS)
      .sort((a, b) => a.distance - b.distance)[0]?.incident || null;
  }, [incidents, activeLocation, municipality, category, presetObj]);

  const categoryOptions = [
    { value: 'Road Surface', label: mr ? 'रस्त्याची स्थिती' : 'Road Surface' },
    { value: 'Water Infrastructure', label: mr ? 'पाणीपुरवठा पायाभूत सुविधा' : 'Water Infrastructure' },
    { value: 'Street Lighting', label: mr ? 'पथदिवे' : 'Street Lighting' },
    { value: 'Public Safety', label: mr ? 'सार्वजनिक सुरक्षा' : 'Public Safety' },
  ];

  const handleQuickJudgeDemo = () => {
    const wakadPreset =
      PRESET_LOCATIONS.find((p) =>
        p.label.toLowerCase().includes('wakad')
      ) || PRESET_LOCATIONS[0];

    setUseCustomLocation(false);
    setSelectedPreset(wakadPreset.label);
    setCategory('Road Surface');
    setPhotoPreview(SAMPLE_PHOTOS.pothole_damage);
    setUploadError('');
    setDescription(
      'Bitumen patch from previous repair washed out again after heavy traffic; deep pothole re-exposed near bridge approach.'
    );
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setUploadError(
        mr ? 'कृपया वैध प्रतिमा निवडा.' : 'Please select a valid image.'
      );
      e.target.value = '';
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setUploadError(
        mr ? 'प्रतिमेचा आकार 10 MB पेक्षा कमी असावा.' : 'Image must be smaller than 10 MB.'
      );
      e.target.value = '';
      return;
    }

    setUploadError('');

    const reader = new FileReader();
    reader.onloadend = () => setPhotoPreview(reader.result);
    reader.readAsDataURL(file);
  };

  const handleCategoryChange = (newCategory) => {
    setCategory(newCategory);

    if (newCategory === 'Street Lighting') {
      setPhotoPreview(SAMPLE_PHOTOS.streetlight);
    } else if (newCategory === 'Water Infrastructure') {
      setPhotoPreview(SAMPLE_PHOTOS.water_leak);
    } else {
      setPhotoPreview(SAMPLE_PHOTOS.pothole_damage);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!activeLocation || !onSubmitReport) return;

    // Preset locations have known coordinates.
    // Custom addresses are not assigned fabricated GPS coordinates.
    const lat = presetObj ? Number(presetObj.lat) : null;
    const lng = presetObj ? Number(presetObj.lng) : null;

    onSubmitReport({
      category,
      location: activeLocation,
      municipality,
      zone: presetObj
        ? presetObj.zone
        : `${customMunicipality} - Field Reported Ward`,
      coords: presetObj
        ? presetObj.coords
        : null,
      lat,
      lng,
      description:
        description.trim() ||
        `Citizen reported ${category.toLowerCase()} defect requiring field verification.`,
      photoUrl: photoPreview,
    });
  };

  const heading = mr
    ? 'पुणे आणि PCMC नागरिक तक्रार नोंदणी'
    : 'Pune & PCMC Citizen Damage Intake';

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white">
            {heading}
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            {mr
              ? 'फोटो पुरावा अपलोड करा. नवीन मालमत्ता क्रमांक देण्यापूर्वी RepairTrace संबंधित नोंदी तपासते.'
              : 'Upload photographic evidence. RepairTrace checks municipality, category and 40m spatial history before creating a new Asset ID.'}
          </p>
        </div>

        <button
          type="button"
          onClick={handleQuickJudgeDemo}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-amber-400/40 bg-amber-400/15 px-3 py-2 text-xs font-bold text-amber-300 transition hover:bg-amber-400 hover:text-slate-950"
        >
          <Zap className="h-3.5 w-3.5" />
          {mr ? 'पुनरावृत्ती चाचणी भरा' : 'Auto-Fill Recurrence Test'}
        </button>
      </div>

      {matchedIncident ? (
        <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-4">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 rounded-lg bg-rose-600 p-2 text-white">
              <Link2 className="h-4 w-4" />
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-bold text-rose-300">
                  {mr
                    ? '40 मीटरमध्ये आधीची मालमत्ता आढळली!'
                    : '40m Spatial Match: Prior Asset History Detected!'}
                </span>
                <span className="rounded bg-rose-500/20 px-2 py-0.5 font-mono text-xs font-bold text-rose-300">
                  {matchedIncident.municipality} • {matchedIncident.id}
                </span>
              </div>
              <p className="text-xs leading-relaxed text-rose-200/90">
                {mr ? (
                  <>
                    या ठिकाणी <strong>{matchedIncident.repairCount || 0} दुरुस्ती नोंदी</strong> आणि{' '}
                    <strong>{matchedIncident.recurrenceCount || 0} पुनरावृत्ती नोंदी</strong> आहेत.
                    ही तक्रार <strong>{matchedIncident.id}</strong> शी जोडली जाईल.
                  </>
                ) : (
                  <>
                    This asset has <strong>{matchedIncident.repairCount || 0} logged repair(s)</strong> and{' '}
                    <strong>{matchedIncident.recurrenceCount || 0} prior recurrence(s)</strong>.
                    Submitting links the report to <strong>{matchedIncident.id}</strong>.
                  </>
                )}
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-xs text-emerald-300">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          <span>
            <strong>
              {mr ? 'नवीन मालमत्ता स्थान:' : 'New Asset Location:'}
            </strong>{' '}
            {mr
              ? 'समान नगरपालिका, प्रकार आणि 40 मीटर परिसरात जुळणारी नोंद आढळलेली नाही.'
              : 'No matching incident was found for this municipality, category and location within 40m.'}
          </span>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-xl border border-slate-800/90 bg-[#151920] p-6 shadow-lg"
      >
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">
            {mr ? '1. पायाभूत सुविधा प्रकार' : '1. Infrastructure Layer'}
          </label>
          <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {categoryOptions.map((item) => (
              <button
                type="button"
                key={item.value}
                onClick={() => handleCategoryChange(item.value)}
                className={`rounded-lg border px-3.5 py-2.5 text-left text-xs font-semibold transition ${
                  category === item.value
                    ? 'border-amber-400 bg-amber-400 text-slate-950'
                    : 'border-slate-800 bg-[#101318] text-slate-300 hover:border-slate-700'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">
              {mr ? '2. पुणे / PCMC ठिकाण' : '2. Pune / PCMC Location Pin'}
            </label>
            <button
              type="button"
              onClick={() => setUseCustomLocation(!useCustomLocation)}
              className="text-xs font-semibold text-amber-400 hover:underline"
            >
              {useCustomLocation
                ? mr ? 'नोंदणीकृत ठिकाण निवडा' : 'Choose tracked corridor'
                : mr ? '+ स्वतःचा पत्ता लिहा' : '+ Enter custom address'}
            </button>
          </div>

          {!useCustomLocation ? (
            <div className="mt-2 space-y-2">
              <div className="relative">
                <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <select
                  value={selectedPreset}
                  onChange={(e) => setSelectedPreset(e.target.value)}
                  required
                  className="w-full rounded-lg border border-slate-800 bg-[#101318] py-2.5 pl-10 pr-4 text-xs font-medium text-slate-100 focus:border-slate-600 focus:outline-none"
                >
                  {PRESET_LOCATIONS.map((loc) => (
                    <option key={loc.label} value={loc.label}>
                      [{loc.municipality}] {loc.label} — {loc.zone}
                    </option>
                  ))}
                </select>
              </div>
              <p className="flex items-center gap-1.5 text-[11px] text-slate-400">
                <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                {mr
                  ? 'पुनरावृत्ती चाचणीसाठी वाकड ब्रिज जंक्शन निवडा.'
                  : 'Select Wakad Bridge Junction (Bhujbal Chowk) to demonstrate recurrence linking.'}
              </p>
            </div>
          ) : (
            <div className="mt-2 flex flex-col gap-2 sm:flex-row">
              <select
                value={customMunicipality}
                onChange={(e) => setCustomMunicipality(e.target.value)}
                className="rounded-lg border border-slate-800 bg-[#101318] px-3 py-2.5 text-xs font-bold text-amber-400 focus:border-slate-600 focus:outline-none"
              >
                <option value="PMC">PMC (Pune)</option>
                <option value="PCMC">PCMC (Pimpri-Chinchwad)</option>
              </select>
              <input
                type="text"
                required
                value={customLocation}
                onChange={(e) => setCustomLocation(e.target.value)}
                placeholder={
                  mr
                    ? 'उदा. औंध IT पार्क रोड / आकुर्डी रेल्वे स्टेशन चौक'
                    : 'e.g., Aundh IT Park Road / Akurdi Railway Station Chowk'
                }
                className="flex-1 rounded-lg border border-slate-800 bg-[#101318] px-3.5 py-2.5 text-xs text-slate-100 placeholder-slate-500 focus:border-slate-600 focus:outline-none"
              />
            </div>
          )}
          {useCustomLocation && (
            <p className="mt-2 text-[11px] text-amber-300/80">
              {mr
                ? 'टीप: अचूक GPS निर्देशांक उपलब्ध नसल्यामुळे जवळच्या ठिकाणाची जुळवणी केली जाणार नाही. समान पत्त्याची नोंद तपासली जाईल.'
                : 'Note: Without verified GPS coordinates, proximity matching is disabled for custom addresses. Exact-name matching is still performed.'}
            </p>
          )}
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">
            {mr ? '3. प्रत्यक्ष निरीक्षण' : '3. Field Observation Notes'}
          </label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={
              mr
                ? 'समस्येची तीव्रता, वाहतुकीवरील परिणाम किंवा पूर्वीची दुरुस्ती पुन्हा खराब झाली आहे का ते लिहा...'
                : 'Describe severity, traffic impact, or whether a previous repair has failed...'
            }
            className="mt-2 w-full rounded-lg border border-slate-800 bg-[#101318] p-3 text-xs text-slate-100 placeholder-slate-500 focus:border-slate-600 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">
            {mr ? '4. छायाचित्र पुरावा' : '4. Photographic Evidence'}
          </label>
          <div className="mt-2 flex flex-col gap-4 sm:flex-row sm:items-center">
            <img
              src={photoPreview}
              alt={mr ? 'पुरावा प्रतिमा' : 'Evidence preview'}
              className="h-24 w-36 rounded-lg border border-slate-700 object-cover"
            />
            <div className="space-y-2">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700">
                <Camera className="h-4 w-4 text-amber-400" />
                {mr ? 'प्रतिमा अपलोड करा' : 'Upload Local Image'}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>
              <p className="text-[11px] text-slate-400">
                {mr
                  ? 'कमाल प्रतिमा आकार: 10 MB.'
                  : 'Sample photo included. You can upload your own image (maximum 10 MB).'}
              </p>
              {uploadError && (
                <p className="text-[11px] text-rose-400">{uploadError}</p>
              )}
            </div>
          </div>
        </div>

        <button
          type="submit"
          className={`flex w-full items-center justify-center gap-2 rounded-lg px-5 py-3 text-xs font-bold shadow-sm transition ${
            matchedIncident
              ? 'bg-rose-600 text-white hover:bg-rose-500'
              : 'bg-amber-400 text-slate-950 hover:bg-amber-300'
          }`}
        >
          {matchedIncident ? (
            <>
              <AlertTriangle className="h-4 w-4" />
              {mr
                ? `${matchedIncident.id} शी पुनरावृत्ती जोडा`
                : `Link Recurrence Evidence to ${matchedIncident.id}`}
            </>
          ) : (
            <>
              <Send className="h-4 w-4" />
              {mr ? 'नवीन कायमस्वरूपी मालमत्ता नोंदवा' : 'Mint Permanent Incident ID & Map Pin'}
            </>
          )}
        </button>
      </form>
    </div>
  );
}
