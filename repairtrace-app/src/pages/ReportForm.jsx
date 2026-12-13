import React, { useState } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Link2,
  MapPin,
  Send,
  Sparkles,
} from 'lucide-react';
import { PRESET_LOCATIONS, SAMPLE_PHOTOS } from '../data/initialIncidents';

export default function ReportForm({ incidents, onSubmitReport }) {
  const [category, setCategory] = useState('Road Surface');
  const [selectedPreset, setSelectedPreset] = useState(
    PRESET_LOCATIONS[0].label
  );
  const [customLocation, setCustomLocation] = useState('');
  const [customMunicipality, setCustomMunicipality] = useState('PMC');
  const [useCustomLocation, setUseCustomLocation] = useState(false);
  const [description, setDescription] = useState('');
  const [photoPreview, setPhotoPreview] = useState(
    SAMPLE_PHOTOS.pothole_damage
  );

  const activeLocation = useCustomLocation
    ? customLocation.trim()
    : selectedPreset;

  const matchedIncident = incidents.find(
    (inc) =>
      inc.location.trim().toLowerCase() === activeLocation.toLowerCase() &&
      activeLocation.length > 0
  );

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setPhotoPreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleCategoryChange = (newCat) => {
    setCategory(newCat);
    if (newCat.includes('Lighting')) {
      setPhotoPreview(SAMPLE_PHOTOS.streetlight);
    } else if (newCat.includes('Water')) {
      setPhotoPreview(SAMPLE_PHOTOS.water_leak);
    } else {
      setPhotoPreview(SAMPLE_PHOTOS.pothole_damage);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!activeLocation) return;

    const presetObj = PRESET_LOCATIONS.find((p) => p.label === activeLocation);

    // Real Pune / PCMC lat-lng coordinates when custom address is entered
    const defaultLat =
      customMunicipality === 'PCMC'
        ? 18.618 + (Math.random() - 0.5) * 0.04
        : 18.525 + (Math.random() - 0.5) * 0.04;
    const defaultLng =
      customMunicipality === 'PCMC'
        ? 73.785 + (Math.random() - 0.5) * 0.05
        : 73.865 + (Math.random() - 0.5) * 0.05;

    const lat = presetObj ? presetObj.lat : Number(defaultLat.toFixed(4));
    const lng = presetObj ? presetObj.lng : Number(defaultLng.toFixed(4));

    onSubmitReport({
      category,
      location: activeLocation,
      municipality: presetObj ? presetObj.municipality : customMunicipality,
      zone: presetObj
        ? presetObj.zone
        : `${customMunicipality} • Field Reported Ward`,
      coords: presetObj ? presetObj.coords : `${lat}° N, ${lng}° E`,
      lat,
      lng,
      description:
        description.trim() ||
        `Citizen reported ${category.toLowerCase()} defect requiring field verification.`,
      photoUrl: photoPreview,
    });
  };

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-white">
          Pune & PCMC Citizen Damage Intake
        </h1>
        <p className="mt-1 text-xs text-slate-400">
          Upload photographic evidence. RepairTrace checks PMC & PCMC spatial
          history before minting a new Incident ID.
        </p>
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
                  Prior History Detected at This Location!
                </span>
                <span className="rounded bg-rose-500/20 px-2 py-0.5 font-mono text-xs font-bold text-rose-300">
                  {matchedIncident.municipality} • {matchedIncident.id}
                </span>
              </div>
              <p className="text-xs leading-relaxed text-rose-200/90">
                This exact junction already has{' '}
                <strong>{matchedIncident.repairCount} logged repair(s)</strong>{' '}
                and{' '}
                <strong>
                  {matchedIncident.recurrenceCount} prior recurrence(s)
                </strong>
                . Submitting will link directly to{' '}
                <strong>{matchedIncident.id}</strong> and flag a repeat failure
                instead of creating a duplicate ticket.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-xs text-emerald-300">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          <span>
            <strong>New GPS Asset Coordinate:</strong> No prior incidents on
            file at this spot. Submitting will mint a permanent Incident ID and
            drop a live pin on the Pune/PCMC map.
          </span>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-xl border border-slate-800/90 bg-[#151920] p-6 shadow-lg"
      >
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">
            1. Infrastructure Layer
          </label>
          <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {[
              'Road Surface',
              'Water Infrastructure',
              'Street Lighting',
              'Public Safety',
            ].map((type) => (
              <button
                type="button"
                key={type}
                onClick={() => handleCategoryChange(type)}
                className={`rounded-lg border px-3.5 py-2.5 text-left text-xs font-semibold transition ${
                  category === type
                    ? 'border-amber-400 bg-amber-400 text-slate-950'
                    : 'border-slate-800 bg-[#101318] text-slate-300 hover:border-slate-700'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">
              2. Pune / PCMC Location Pin
            </label>
            <button
              type="button"
              onClick={() => setUseCustomLocation(!useCustomLocation)}
              className="text-xs font-semibold text-amber-400 hover:underline"
            >
              {useCustomLocation
                ? 'Choose tracked Pune/PCMC corridor'
                : '+ Enter custom Pune/PCMC address'}
            </button>
          </div>

          {!useCustomLocation ? (
            <div className="mt-2 space-y-2">
              <div className="relative">
                <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <select
                  value={selectedPreset}
                  onChange={(e) => setSelectedPreset(e.target.value)}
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
                Select <strong>Wakad Bridge Junction (Bhujbal Chowk)</strong> or{' '}
                <strong>FC Road</strong> to demonstrate live recurrence linking.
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
                placeholder="e.g., Aundh IT Park Road / Akurdi Railway Station Chowk"
                className="flex-1 rounded-lg border border-slate-800 bg-[#101318] px-3.5 py-2.5 text-xs text-slate-100 placeholder-slate-500 focus:border-slate-600 focus:outline-none"
              />
            </div>
          )}
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">
            3. Field Observation Notes
          </label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe severity, traffic impact, or whether a previous PMC/PCMC patch has failed..."
            className="mt-2 w-full rounded-lg border border-slate-800 bg-[#101318] p-3 text-xs text-slate-100 placeholder-slate-500 focus:border-slate-600 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">
            4. Photographic Evidence
          </label>
          <div className="mt-2 flex flex-col gap-4 sm:flex-row sm:items-center">
            <img
              src={photoPreview}
              alt="Evidence preview"
              className="h-24 w-36 rounded-lg border border-slate-700 object-cover"
            />
            <div className="space-y-2">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700">
                <Camera className="h-4 w-4 text-amber-400" />
                Upload Local Image
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>
              <p className="text-[11px] text-slate-400">
                Pre-loaded with sample photo for instant demo, or upload any
                photo from your device.
              </p>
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
              Link Recurrence Evidence to {matchedIncident.id}
            </>
          ) : (
            <>
              <Send className="h-4 w-4" />
              Mint Permanent Incident ID & Map Pin
            </>
          )}
        </button>
      </form>
    </div>
  );
}
