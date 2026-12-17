[repairtrace_readme.md](https://github.com/user-attachments/files/36508749/repairtrace_readme.md)
# RepairTrace

**Permanent digital memory for public infrastructure — built for Pune (PMC) & Pimpri-Chinchwad (PCMC).**

---

## 🔗 Live Links

* **Live Frontend (Vercel):** [https://repairtrace-jet.vercel.app](https://repairtrace-jet.vercel.app)
* **Live Backend API (Render):** [https://repairtrace-77vn.onrender.com](https://repairtrace-77vn.onrender.com)
* **Sample API Endpoint:** [https://repairtrace-77vn.onrender.com/api/incidents](https://repairtrace-77vn.onrender.com/api/incidents)
* **GitHub Repository:** [https://github.com/Pratik-712/repairtrace](https://github.com/Pratik-712/repairtrace)

---

## 🚀 Semi-Final Refinements (Rack It Up 2026)

* **Backend-Authoritative Spatial Matching:** Moved recurrence detection into Spring Boot using configurable **40m Haversine** proximity, incident category matching, and prior repair history to prevent duplicate tickets and false positives.
* **Traceable AI Infrastructure Audit:** Strengthened Spring AI (Google Gemini) diagnostics to flag repeat-failure hotspots, urgent inspections, and unsuccessful repairs—grounding findings directly in real Asset IDs (e.g., `RT-1042` at Wakad Bridge).
* **Repair Verification & Photo Persistence:** Added before/after repair photo verification alongside repair dates and status, backed by verified H2 SQL `@Lob`/`TEXT` persistence and `10MB` multipart/Tomcat upload limits on Render.
* **Bilingual Marathi Accessibility:** Added an interactive **`EN / मराठी`** toggle on the Spring AI asset audit banner alongside Marathi civic notices (`मराठी नागरी सूचना`) for PMC & PCMC ward inspectors and local residents.
* **Live Database Metrics & Production Hardening:** Surfaced real database-driven dashboard metrics (total incidents, recurrences detected, repairs completed, awaiting verification), restricted production CORS, and added a 1-click **"Auto-Fill Recurrence Test"** preset for instant judge verification.

---

## 🎯 The Problem

Portals like PMC Care, PCMC Smart Sarathi, and Swachhata close tickets after a contractor's quick surface patch. When the same pothole or pipeline leak reopens 3–4 weeks later during monsoon traffic, citizens file a *new* complaint and the city creates a *new* ticket—erasing repair history and masking repeat contractor failures.

## 💡 How RepairTrace Works

1. **Permanent Asset IDs:** Every physical defect receives a permanent ID (e.g., `RT-1042` at Wakad Bridge Junction) with a chronological photo timeline (`Report → Repair → Recurrence`).
2. **40m Haversine Spatial Deduplication:** When a new report arrives within a configurable **40-meter radius** of an existing asset in the same category, the Spring Boot backend automatically links it as a **Recurrence** instead of opening a duplicate ticket.
3. **Before / After Repair Verification:** Maintenance crews attach repair photos and notes to the timeline, allowing citizens and inspectors to verify whether repairs actually hold up over time.
4. **Spring AI Root-Cause Audits:** Automated diagnostics analyze repeat-failure patterns across real Asset IDs and repair timelines, surfacing inspection alerts in both **English and Marathi**.

---

## 🧪 Quick Judge Demo Flow

1. Open [https://repairtrace-jet.vercel.app](https://repairtrace-jet.vercel.app).
2. Click the pulsing marker **`RT-1042` (Wakad Bridge Junction)** on the Pune & PCMC Leaflet map to view its prior repair and recurrence history.
3. Click the **`मराठी` / `English`** toggle button on the **Spring AI Infrastructure Audit** banner.
4. Navigate to **Report Damage** → click **Auto-Fill Recurrence Test** → submit the report.
5. Refresh the page (`F5`) to verify the newly linked recurrence and photo evidence persist live from the H2 SQL database on Render.

---

## 🛠️ Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend & GIS** | React 19, Tailwind CSS, Leaflet.js (OpenStreetMap), Lucide Icons — deployed on **Vercel** |
| **Backend & AI** | Java 21, Spring Boot 4.1.3 REST API, Spring AI (Google Gemini) — deployed on **Render** |
| **Database & Storage** | Spring Data JPA, file-backed H2 SQL (`INCIDENTS` & `TIMELINE_EVENTS`), `@Lob`/`TEXT` photo storage, `10MB` multipart upload limits |
| **Spatial Engine** | Backend-authoritative configurable 40m Haversine radius matching (proximity + category + repair history) |
| **Partner Tool** | Built with **OxCode** AI software engineer agent in VS Code |

---

## 📂 Repository Structure

```text
repairtrace/
├── repairtrace-app/        # React + Tailwind + Leaflet frontend (Vercel)
│   └── src/
│       ├── components/     # StatusBadge, Map & UI components
│       ├── data/           # Seed & sample photo references
│       └── pages/          # Dashboard, ReportForm (40m + Auto-Fill), IncidentDetail (EN/मराठी)
└── repairtrace-backend/    # Spring Boot 4.1.3 + Java 21 + H2 SQL backend (Render)
    └── src/main/
        ├── java/com/repairtrace/
        │   ├── config/     # CorsConfig
        │   ├── controller/ # REST endpoints (/api/incidents)
        │   ├── model/      # Incident & TimelineEvent entities
        │   └── service/    # Haversine matching & Spring AI audit logic
        └── resources/
            └── application.properties
```

---

## 💻 Local Development

### Backend (`repairtrace-backend`)
```bash
cd repairtrace-backend
./mvnw spring-boot:run
```
Runs at `http://localhost:8080`.

### Frontend (`repairtrace-app`)
```bash
cd repairtrace-app
npm install
npm run dev
```
Runs at `http://localhost:5173`.

---

## 👤 Author

**Pratik Narayan Labade**  
*Rack It Up 2026 — AI for Everyday India*
