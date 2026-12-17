
import React, { useEffect, useState } from 'react';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import Dashboard from './pages/Dashboard';
import IncidentList from './pages/IncidentList';
import ReportForm from './pages/ReportForm';
import IncidentDetail from './pages/IncidentDetail';
import { INITIAL_INCIDENTS } from './data/initialIncidents';
import AIAssistant from './pages/AIAssistant';

const API_BASE = `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'}/api/incidents`;
const STORAGE_KEY = 'repairtrace_pune_pcmc_leaflet_v4';

export default function App() {
  const [incidents, setIncidents] = useState(INITIAL_INCIDENTS);
  const [backendConnected, setBackendConnected] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedIncidentId, setSelectedIncidentId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [municipalityFilter, setMunicipalityFilter] = useState('ALL');
  const [toastBanner, setToastBanner] = useState(null);

  // One shared language setting for the application.
  const [language, setLanguage] = useState('en');

  const showToast = (message, tone = 'neutral') => {
    setToastBanner({ message, tone });
    setTimeout(() => setToastBanner(null), 5000);
  };

  useEffect(() => {
    const fetchIncidents = async () => {
      try {
        const res = await fetch(API_BASE);
        if (!res.ok) throw new Error('Backend returned non-200');

        const data = await res.json();
        setIncidents(data);
        setBackendConnected(true);
      } catch (err) {
        console.warn('Spring Boot API unreachable, using local fallback:', err);
        setBackendConnected(false);

        try {
          const saved = localStorage.getItem(STORAGE_KEY);
          if (saved) setIncidents(JSON.parse(saved));
        } catch (storageError) {
          console.error('Could not load local fallback data:', storageError);
        }
      }
    };

    fetchIncidents();
  }, []);

  const refreshFromBackend = async () => {
    const res = await fetch(API_BASE);
    if (!res.ok) throw new Error('Could not refresh incidents from backend');

    const data = await res.json();
    setIncidents(data);
    setBackendConnected(true);
    return data;
  };

  const handleSubmitReport = async (payload) => {
    try {
      const res = await fetch(`${API_BASE}/report`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error('Failed to submit report to Spring Boot');

      const savedIncident = await res.json();
      await refreshFromBackend();

      setSelectedIncidentId(savedIncident.id);
      setActiveTab('detail');

      showToast(
        `Spring Boot saved incident ${savedIncident.id} for ${savedIncident.municipality}.`,
        'success'
      );
    } catch (err) {
      console.error(err);
      showToast('Error reaching Spring Boot backend. Report was not confirmed.', 'danger');
    }
  };

  const handleLogRepair = async (
    incidentId,
    { actor, notes, photoUrl, beforePhotoUrl, afterPhotoUrl }
  ) => {
    try {
      const res = await fetch(`${API_BASE}/${incidentId}/repairs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          actor,
          notes,
          photoUrl,
          beforePhotoUrl,
          afterPhotoUrl,
        }),
      });

      if (!res.ok) {
        const message = await res.text();
        throw new Error(message || 'Failed to record repair');
      }

      await refreshFromBackend();

      showToast(
        `Repair evidence saved for ${incidentId}. Independent verification is pending.`,
        'success'
      );
    } catch (err) {
      console.error(err);
      showToast('Failed to save repair evidence to Spring Boot.', 'danger');
    }
  };

  const handleLogRecurrence = async (incidentId, { actor, notes, photoUrl }) => {
    try {
      const res = await fetch(`${API_BASE}/${incidentId}/recurrences`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ actor, notes, photoUrl }),
      });

      if (!res.ok) throw new Error('Failed to flag recurrence');

      await refreshFromBackend();

      showToast(`Recurrence persisted on ${incidentId}.`, 'danger');
    } catch (err) {
      console.error(err);
      showToast('Failed to flag recurrence in Spring Boot.', 'danger');
    }
  };

  const handleVerifyRepair = async (incidentId, eventId, { actor, notes, photoUrl }) => {
    try {
      const res = await fetch(
        `${API_BASE}/${incidentId}/repairs/${encodeURIComponent(eventId)}/verify`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ actor, notes, photoUrl }),
        }
      );

      if (!res.ok) {
        const message = await res.text();
        throw new Error(message || 'Repair verification failed');
      }

      await refreshFromBackend();

      showToast(
        `Repair verification successfully recorded for ${incidentId}.`,
        'success'
      );
    } catch (err) {
      console.error(err);
      showToast(
        `Could not verify repair for ${incidentId}. ${err.message}`,
        'danger'
      );
    }
  };

  const handleSelectIncident = (id) => {
    setSelectedIncidentId(id);
    setActiveTab('detail');
  };

  const handleResetDemo = async () => {
    try {
      const res = await fetch(`${API_BASE}/reset`, { method: 'POST' });
      if (!res.ok) throw new Error('Failed to reset database');

      const seeded = await res.json();
      setIncidents(seeded);
      setBackendConnected(true);
      setMunicipalityFilter('ALL');
      setActiveTab('dashboard');
      setSelectedIncidentId(null);

      showToast(
        'Spring Boot H2 database reset to initial Pune & PCMC demo records.',
        'neutral'
      );
    } catch (err) {
      console.error(err);
      showToast('Could not reset Spring Boot database.', 'danger');
    }
  };

  const visibleByMunicipality =
    municipalityFilter === 'ALL'
      ? incidents
      : incidents.filter((i) => i.municipality === municipalityFilter);

  const selectedIncident = incidents.find((i) => i.id === selectedIncidentId);

  const recurringCount = visibleByMunicipality.filter(
    (i) => i.status === 'Recurring'
  ).length;

  const statusText = backendConnected
    ? language === 'mr'
      ? 'RepairTrace API जोडलेले · डेटाबेस कनेक्शन सक्रिय'
      : 'RepairTrace API Connected · Database Connection Active'
    : language === 'mr'
    ? 'ऑफलाइन मोड · बॅकएंड उपलब्ध नाही — डेमो डेटा दाखवला जाऊ शकतो'
    : 'Offline Mode · Backend unavailable — demo data may be shown';

  return (
    <div className="flex min-h-screen bg-[#0e1013] text-slate-100">
      <Sidebar
        activeTab={activeTab}
        setActiveTab={(tab) => {
          setActiveTab(tab);
          if (tab !== 'detail') setSelectedIncidentId(null);
        }}
        onResetDemo={handleResetDemo}
        language={language}
        setLanguage={setLanguage}
      />

      <div className="flex flex-1 flex-col overflow-x-hidden">
        <TopBar
          activeTab={activeTab}
          selectedIncident={selectedIncident}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          municipalityFilter={municipalityFilter}
          setMunicipalityFilter={setMunicipalityFilter}
          onNavigate={(tab) => {
            setActiveTab(tab);
            if (tab !== 'detail') setSelectedIncidentId(null);
          }}
          recurringCount={recurringCount}
          language={language}
          setLanguage={setLanguage}
        />

        <div className="flex items-center justify-between border-b border-slate-800/60 bg-[#111419] px-5 py-1.5 text-[11px]">
          <div className="flex items-center gap-2">
            <span
              className={`h-2 w-2 rounded-full ${
                backendConnected ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
              }`}
            />
            <span className="font-medium text-slate-400">{statusText}</span>
          </div>
        </div>

        {toastBanner && (
          <div className="px-5 pt-4">
            <div
              className={`rounded-xl border px-4 py-2.5 text-xs font-semibold shadow-lg ${
                toastBanner.tone === 'danger'
                  ? 'border-rose-500/40 bg-rose-500/15 text-rose-300'
                  : toastBanner.tone === 'success'
                  ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                  : 'border-slate-700 bg-slate-800 text-slate-200'
              }`}
            >
              {toastBanner.message}
            </div>
          </div>
        )}

        <main className="flex-1 p-5">
          {activeTab === 'dashboard' && (
            <Dashboard
              incidents={incidents}
              onSelectIncident={handleSelectIncident}
              municipalityFilter={municipalityFilter}
              language={language}
            />
          )}

          {activeTab === 'incidents' && (
            <IncidentList
              incidents={visibleByMunicipality}
              onSelectIncident={handleSelectIncident}
              externalSearch={searchQuery}
              language={language}
            />
          )}

          {activeTab === 'report' && (
            <ReportForm
              incidents={incidents}
              onSubmitReport={handleSubmitReport}
              language={language}
            />
          )}

          {activeTab === 'detail' && selectedIncident && (
            <IncidentDetail
              incident={selectedIncident}
              onBack={() => setActiveTab('dashboard')}
              onLogRepair={handleLogRepair}
              onLogRecurrence={handleLogRecurrence}
              onVerifyRepair={handleVerifyRepair}
              language={language}
              setLanguage={setLanguage}
            />
          )}

          {activeTab === 'ai' && (
            <AIAssistant language={language} />
          )}
        </main>
      </div>
    </div>
  );
}
