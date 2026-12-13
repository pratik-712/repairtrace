import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import {
  Check,
  Layers,
  Map as MapIcon,
  Navigation,
} from 'lucide-react';

const MAP_LAYERS = [
  { id: 'ALL', label: 'Show All Assets' },
  { id: 'Recurring', label: 'Recurring Failures' },
  { id: 'Open', label: 'Open Defects' },
  { id: 'Repaired', label: 'Repaired (Holding)' },
  { id: 'Road Surface', label: 'Road & Potholes' },
  { id: 'Water Infrastructure', label: 'Water & Drainage' },
  { id: 'Street Lighting', label: 'Street Lighting' },
];

const TILE_STYLES = {
  dark: {
    label: 'Dark Command',
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap contributors',
    className: 'dark-osm-tiles',
  },
  street: {
    label: 'Street Map',
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap contributors',
    className: '',
  },
};

export default function CityOperationsMap({
  incidents,
  onSelectIncident,
  municipalityFilter,
}) {
  const [activeLayer, setActiveLayer] = useState('ALL');
  const [tileMode, setTileMode] = useState('dark');

  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const tileLayerRef = useRef(null);
  const markersLayerRef = useRef(null);

  const visibleIncidents = incidents.filter((inc) => {
    if (activeLayer === 'ALL') return true;
    if (['Recurring', 'Open', 'Repaired'].includes(activeLayer)) {
      return inc.status === activeLayer;
    }
    return inc.category === activeLayer;
  });

  // Initialize Leaflet Real Interactive Map centered on Pune & PCMC
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [18.565, 73.825], // Centered between Pune (PMC) & Pimpri-Chinchwad (PCMC)
      zoom: 12,
      zoomControl: false,
    });

    L.control.zoom({ position: 'bottomright' }).addTo(map);

    const tileLayer = L.tileLayer(TILE_STYLES.dark.url, {
      attribution: TILE_STYLES.dark.attribution,
      maxZoom: 19,
    }).addTo(map);

    const markersGroup = L.layerGroup().addTo(map);

    mapInstanceRef.current = map;
    tileLayerRef.current = tileLayer;
    markersLayerRef.current = markersGroup;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Switch between Dark Command tiles and Standard Street tiles
  useEffect(() => {
  if (!tileLayerRef.current) return;
  tileLayerRef.current.setUrl(TILE_STYLES[tileMode].url);
  const container = tileLayerRef.current.getContainer();
  if (container) {
    container.style.filter =
      tileMode === 'dark'
        ? 'invert(100%) hue-rotate(180deg) brightness(92%) contrast(92%)'
        : 'none';
  }
}, [tileMode]);

  // Smooth flyTo when switching PMC / PCMC / All Pune Metro
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    if (municipalityFilter === 'PCMC') {
      mapInstanceRef.current.flyTo([18.618, 73.785], 12, { duration: 0.9 });
    } else if (municipalityFilter === 'PMC') {
      mapInstanceRef.current.flyTo([18.525, 73.868], 12, { duration: 0.9 });
    } else {
      mapInstanceRef.current.flyTo([18.565, 73.825], 11, { duration: 0.9 });
    }
  }, [municipalityFilter]);

  // Render live custom HTML markers for filtered Pune & PCMC incidents
  useEffect(() => {
    if (!markersLayerRef.current || !mapInstanceRef.current) return;
    const group = markersLayerRef.current;
    group.clearLayers();

    visibleIncidents.forEach((inc) => {
      const lat = inc.lat ?? 18.5204;
      const lng = inc.lng ?? 73.8567;
      const isRecurring = inc.status === 'Recurring';
      const isRepaired = inc.status === 'Repaired';

      const bgColor = isRecurring
        ? '#f43f5e'
        : isRepaired
        ? '#10b981'
        : '#fbbf24';

      const textColor = isRecurring ? '#ffffff' : '#090d16';

      const customIcon = L.divIcon({
        className: 'repairtrace-custom-pin',
        iconSize: [34, 34],
        iconAnchor: [17, 17],
        html: `
          <div style="position:relative;width:34px;height:34px;display:flex;align-items:center;justify-content:center;cursor:pointer;">
            ${
              isRecurring
                ? `<span class="rt-pulse-ring" style="position:absolute;inset:-4px;border-radius:9999px;background:rgba(244,63,94,0.45);"></span>`
                : ''
            }
            <div style="position:relative;width:28px;height:28px;border-radius:9999px;background:${bgColor};color:${textColor};display:flex;align-items:center;justify-content:center;font-weight:800;font-size:11px;border:2px solid #0e1013;box-shadow:0 4px 14px rgba(0,0,0,0.65);">
              ${isRecurring ? '!' : isRepaired ? '✓' : '•'}
            </div>
            <div style="position:absolute;top:31px;white-space:nowrap;background:rgba(15,23,42,0.92);color:#f8fafc;border:1px solid #334155;padding:1px 5px;border-radius:4px;font-family:monospace;font-size:10px;font-weight:700;">
              <span style="color:#fbbf24;">${inc.municipality}</span>·${inc.id}
            </div>
          </div>
        `,
      });

      const marker = L.marker([lat, lng], { icon: customIcon });

      const statusHex = isRecurring
        ? '#fb7185'
        : isRepaired
        ? '#34d399'
        : '#fbbf24';

      const popupHtml = `
        <div style="min-width:210px;font-family:Inter,sans-serif;">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;">
            <span style="background:rgba(251,191,36,0.15);color:#fbbf24;padding:2px 6px;border-radius:4px;font-size:10px;font-weight:700;">
              ${inc.municipality} • ${inc.id}
            </span>
            <span style="color:${statusHex};font-size:11px;font-weight:700;">
              ${inc.status} (${inc.recurrenceCount}x)
            </span>
          </div>
          <div style="font-size:12px;font-weight:700;color:#ffffff;line-height:1.35;">
            ${inc.location}
          </div>
          <div style="font-size:11px;color:#94a3b8;margin-top:4px;">
            ${inc.category} • ${inc.repairCount} repair(s) logged
          </div>
          <button
            id="inspect-btn-${inc.id}"
            style="margin-top:10px;width:100%;background:#fbbf24;color:#090d16;border:none;border-radius:6px;padding:6px 10px;font-size:11px;font-weight:700;cursor:pointer;"
          >
            Inspect Full Timeline →
          </button>
        </div>
      `;

      marker.bindPopup(popupHtml);

      marker.on('popupopen', () => {
        const btn = document.getElementById(`inspect-btn-${inc.id}`);
        if (btn) {
          btn.onclick = () => onSelectIncident(inc.id);
        }
      });

      marker.addTo(group);
    });
  }, [visibleIncidents, onSelectIncident]);

  return (
    <div className="relative flex h-[430px] flex-col overflow-hidden rounded-xl border border-slate-800/90 bg-[#14181f] shadow-lg">
      {/* Top Overlay Header */}
      <div className="pointer-events-none absolute left-3.5 right-3.5 top-3.5 z-[500] flex flex-wrap items-center justify-between gap-2">
        <div className="pointer-events-auto flex items-center gap-2 rounded-lg border border-slate-800 bg-[#13161c]/95 px-3 py-1.5 shadow-md backdrop-blur">
          <Navigation className="h-3.5 w-3.5 text-amber-400" />
          <span className="text-xs font-bold tracking-wide text-slate-100">
            Live Pune & PCMC Street Map
          </span>
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          {/* Dark / Street Tile Toggle */}
          <button
            onClick={() =>
              setTileMode((prev) => (prev === 'dark' ? 'street' : 'dark'))
            }
            className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#13161c]/95 px-2.5 py-1.5 text-[11px] font-semibold text-slate-200 shadow-md backdrop-blur hover:border-amber-400/50 hover:text-amber-300"
          >
            <MapIcon className="h-3.5 w-3.5 text-amber-400" />
            {tileMode === 'dark' ? 'Switch to Light Roads' : 'Switch to Dark Map'}
          </button>

          <div className="flex items-center gap-1.5 rounded-lg border border-slate-800 bg-[#13161c]/95 px-2.5 py-1.5 text-[11px] font-medium text-slate-300 shadow-md backdrop-blur">
            <Layers className="h-3.5 w-3.5 text-slate-400" />
            <span>{visibleIncidents.length} Pins</span>
          </div>
        </div>
      </div>

      {/* Left Floating Telemetry Layer Control Panel */}
      <div className="absolute bottom-4 left-3.5 top-14 z-[500] hidden w-48 flex-col justify-between rounded-xl border border-slate-800/90 bg-[#12151a]/92 p-2.5 shadow-xl backdrop-blur-md sm:flex">
        <div className="space-y-1">
          <div className="px-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Telemetry Layers
          </div>
          {MAP_LAYERS.map((layer) => {
            const selected = activeLayer === layer.id;
            return (
              <button
                key={layer.id}
                onClick={() => setActiveLayer(layer.id)}
                className={`flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-[11px] font-medium transition ${
                  selected
                    ? 'bg-slate-800/90 text-white'
                    : 'text-slate-400 hover:bg-slate-800/40 hover:text-slate-200'
                }`}
              >
                <span
                  className={`flex h-3.5 w-3.5 items-center justify-center rounded ${
                    selected ? 'text-amber-400' : 'text-slate-600'
                  }`}
                >
                  {selected ? <Check className="h-3 w-3" /> : '•'}
                </span>
                <span className="truncate">{layer.label}</span>
              </button>
            );
          })}
        </div>

        <div className="border-t border-slate-800 pt-2 text-[10px] text-slate-400">
          <div className="flex items-center justify-between px-1">
            <span className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-rose-500" /> Recurring
            </span>
            <span className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-amber-400" /> Open
            </span>
            <span className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-emerald-400" /> Fixed
            </span>
          </div>
        </div>
      </div>

      {/* Real Interactive Leaflet Map Mount */}
      <div ref={mapContainerRef} className="h-full w-full z-10" />
    </div>
  );
}
