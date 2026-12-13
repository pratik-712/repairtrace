package com.repairtrace.config;

import com.repairtrace.model.Incident;
import com.repairtrace.model.TimelineEvent;
import com.repairtrace.repository.IncidentRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class DataSeeder implements CommandLineRunner {

    private final IncidentRepository repository;

    private static final String POTHOLE_IMG = "https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=800&q=80";
    private static final String REPAIR_IMG = "https://images.unsplash.com/photo-1584467541268-b040f83be3fd?auto=format&fit=crop&w=800&q=80";
    private static final String LIGHT_IMG = "https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=800&q=80";
    private static final String WATER_IMG = "https://images.unsplash.com/photo-1585829365295-ab7cd400c167?auto=format&fit=crop&w=800&q=80";

    public DataSeeder(IncidentRepository repository) {
        this.repository = repository;
    }

    @Override
    public void run(String... args) {
        if (repository.count() == 0) {
            seedPuneAndPcmcIncidents();
        }
    }

    @Transactional
    public void resetAndSeed() {
        repository.deleteAll();
        seedPuneAndPcmcIncidents();
    }

    private void seedPuneAndPcmcIncidents() {
        Incident i1 = new Incident();
        i1.setId("RT-1042");
        i1.setMunicipality("PCMC");
        i1.setCategory("Road Surface");
        i1.setTitle("Recurring Asphalt Crater");
        i1.setLocation("Wakad Bridge Junction (Bhujbal Chowk)");
        i1.setZone("PCMC Zone D • Ward 53 (Wakad)");
        i1.setCoords("18.5987° N, 73.7688° E");
        i1.setLat(18.5987);
        i1.setLng(73.7688);
        i1.setStatus("Recurring");
        i1.setRecurrenceCount(2);
        i1.setRepairCount(2);
        i1.setCreatedAt("2026-01-14");
        i1.setLastUpdated("10:35 AM");
        i1.setInsightFlag("High failure frequency along Mumbai-Bengaluru Highway service approach: Patching degraded within 24 days twice. Sub-base stormwater drainage audit advised.");
        i1.addTimelineEvent(new TimelineEvent("EV-1", "REPORT", "Initial Citizen Damage Report", "2026-01-14", "Citizen #4821 (Wakad)", "Deep crater near Bhujbal Chowk left-turn slip road causing heavy IT corridor bottleneck.", POTHOLE_IMG));
        i1.addTimelineEvent(new TimelineEvent("EV-2", "REPAIR", "Cold-Mix Asphalt Patch Applied", "2026-02-02", "PCMC Road Maintenance Unit D", "Filled depression with cold-mix asphalt and compacted surface. Work order #PCMC-8812 closed.", REPAIR_IMG));
        i1.addTimelineEvent(new TimelineEvent("EV-3", "RECURRENCE", "Recurrence Detected — Linked to RT-1042", "2026-03-11", "Citizen #9104 (Auto-Linked)", "Patch stripped away under heavy multi-axle transit; crater reopened at exact GPS pin.", POTHOLE_IMG));
        i1.addTimelineEvent(new TimelineEvent("EV-4", "REPAIR", "Second Hot-Mix Bitumen Reseal", "2026-04-06", "PCMC Road Maintenance Unit D", "Re-excavated edges and applied hot-mix bitumen patch. Work order #PCMC-9104 closed.", REPAIR_IMG));
        i1.addTimelineEvent(new TimelineEvent("EV-5", "RECURRENCE", "2nd Recurrence Flagged — Structural Warning", "2026-05-03", "Citizen #1109 (Auto-Linked)", "Surface sinking again in identical footprint. Flagged for PCMC structural sub-base inspection.", POTHOLE_IMG));
        repository.save(i1);

        Incident i2 = new Incident();
        i2.setId("RT-1043");
        i2.setMunicipality("PMC");
        i2.setCategory("Road Surface");
        i2.setTitle("Utility Trench Settlement");
        i2.setLocation("FC Road Near Fergusson College Gate");
        i2.setZone("PMC Zone 6 • Ward 16 (Shivajinagar-Erandwane)");
        i2.setCoords("18.5226° N, 73.8415° E");
        i2.setLat(18.5226);
        i2.setLng(73.8415);
        i2.setStatus("Recurring");
        i2.setRecurrenceCount(1);
        i2.setRepairCount(1);
        i2.setCreatedAt("2026-02-18");
        i2.setLastUpdated("10:28 AM");
        i2.setInsightFlag("Repeat trench settlement 36 days after reinstatement. Improper backfill compaction suspected.");
        i2.addTimelineEvent(new TimelineEvent("EV-201", "REPORT", "Initial Citizen Damage Report", "2026-02-18", "Citizen #3310 (Deccan)", "Sunken bitumen strip across carriageway where underground cable trench was closed.", POTHOLE_IMG));
        i2.addTimelineEvent(new TimelineEvent("EV-202", "REPAIR", "Surface Leveling & Bitumen Overlay", "2026-03-20", "PMC Road Dept Zone 6", "Applied leveling coat and rolled surface flush with adjoining asphalt.", REPAIR_IMG));
        i2.addTimelineEvent(new TimelineEvent("EV-203", "RECURRENCE", "Recurrence Detected — Linked to RT-1043", "2026-04-28", "Citizen #7742 (Auto-Linked)", "Trench line subsided again creating a 4-inch ridge hazardous to two-wheelers.", POTHOLE_IMG));
        repository.save(i2);

        Incident i3 = new Incident();
        i3.setId("RT-1044");
        i3.setMunicipality("PCMC");
        i3.setCategory("Water Infrastructure");
        i3.setTitle("Main Valve Chamber Seepage");
        i3.setLocation("Nashik Phata Flyover – Kasarwadi Main Valve");
        i3.setZone("PCMC Zone C • Ward 63 (Kasarwadi)");
        i3.setCoords("18.6068° N, 73.8214° E");
        i3.setLat(18.6068);
        i3.setLng(73.8214);
        i3.setStatus("Recurring");
        i3.setRecurrenceCount(1);
        i3.setRepairCount(1);
        i3.setCreatedAt("2026-03-04");
        i3.setLastUpdated("10:12 AM");
        i3.setInsightFlag("Repeat pressure seepage on Pune-Mumbai Old Highway corridor. Gasket fatigue suspected.");
        i3.addTimelineEvent(new TimelineEvent("EV-301", "REPORT", "Initial Citizen Damage Report", "2026-03-04", "Citizen #5520 (Kasarwadi)", "Pressurized water leaking from sluice valve chamber near flyover ramp.", WATER_IMG));
        i3.addTimelineEvent(new TimelineEvent("EV-302", "REPAIR", "Flange Gasket Replacement", "2026-03-22", "PCMC Water Supply Division", "Replaced rubber flange packing and torqued chamber bolts.", REPAIR_IMG));
        i3.addTimelineEvent(new TimelineEvent("EV-303", "RECURRENCE", "Recurrence Detected — Linked to RT-1044", "2026-05-01", "Citizen #8821 (Auto-Linked)", "Water pooling again around the exact same chamber lid.", WATER_IMG));
        repository.save(i3);

        Incident i4 = new Incident();
        i4.setId("RT-1045");
        i4.setMunicipality("PMC");
        i4.setCategory("Street Lighting");
        i4.setTitle("High-Mast LED Driver Failure");
        i4.setLocation("Kharadi EON IT Park – Mundhwa Bypass");
        i4.setZone("PMC Zone 1 • Ward 4 (East Kharadi)");
        i4.setCoords("18.5515° N, 73.9348° E");
        i4.setLat(18.5515);
        i4.setLng(73.9348);
        i4.setStatus("Repaired");
        i4.setRecurrenceCount(0);
        i4.setRepairCount(1);
        i4.setCreatedAt("2026-04-10");
        i4.setLastUpdated("09:58 AM");
        i4.setInsightFlag("Repair holding steady for 45+ days with zero follow-up complaints.");
        i4.addTimelineEvent(new TimelineEvent("EV-401", "REPORT", "Initial Citizen Damage Report", "2026-04-10", "Citizen #6198 (Kharadi)", "Four median streetlights dark along bypass stretch near EON IT Park.", LIGHT_IMG));
        i4.addTimelineEvent(new TimelineEvent("EV-402", "REPAIR", "Surge-Protected LED Drivers Installed", "2026-04-14", "PMC Electrical Dept Zone 1", "Replaced feeder contactor and faulty LED drivers; verified full illumination.", LIGHT_IMG));
        repository.save(i4);

        Incident i5 = new Incident();
        i5.setId("RT-1046");
        i5.setMunicipality("PMC");
        i5.setCategory("Public Safety");
        i5.setTitle("Damaged Pedestrian Grate & Kerb");
        i5.setLocation("Swargate Bus Depot – Satara Road Junction");
        i5.setZone("PMC Zone 5 • Ward 38 (Shivdarshan-Padmavati)");
        i5.setCoords("18.5018° N, 73.8636° E");
        i5.setLat(18.5018);
        i5.setLng(73.8636);
        i5.setStatus("Open");
        i5.setRecurrenceCount(0);
        i5.setRepairCount(0);
        i5.setCreatedAt("2026-05-10");
        i5.setLastUpdated("09:46 AM");
        i5.setInsightFlag("Awaiting initial PMC Zone 5 field dispatch.");
        i5.addTimelineEvent(new TimelineEvent("EV-501", "REPORT", "Initial Citizen Damage Report", "2026-05-10", "Citizen #2204 (Swargate)", "Broken stormwater grating near bus bay exit posing pedestrian hazard.", POTHOLE_IMG));
        repository.save(i5);

        Incident i6 = new Incident();
        i6.setId("RT-1047");
        i6.setMunicipality("PCMC");
        i6.setCategory("Road Surface");
        i6.setTitle("Underpass Approach Pothole Cluster");
        i6.setLocation("Nigdi Bhakti-Shakti Chowk Underpass");
        i6.setZone("PCMC Zone A • Ward 14 (Nigdi)");
        i6.setCoords("18.6517° N, 73.7684° E");
        i6.setLat(18.6517);
        i6.setLng(73.7684);
        i6.setStatus("Repaired");
        i6.setRecurrenceCount(0);
        i6.setRepairCount(1);
        i6.setCreatedAt("2026-04-18");
        i6.setLastUpdated("09:34 AM");
        i6.setInsightFlag("Mastic asphalt resurfacing holding well under BRTS bus traffic.");
        i6.addTimelineEvent(new TimelineEvent("EV-601", "REPORT", "Initial Citizen Damage Report", "2026-04-18", "Citizen #1944 (Nigdi)", "Multiple potholes at grade separator entry near Bhakti-Shakti.", POTHOLE_IMG));
        i6.addTimelineEvent(new TimelineEvent("EV-602", "REPAIR", "Mastic Asphalt Wearing Coat", "2026-04-23", "PCMC Zone A Engineering", "Milled damaged top layer and laid heavy-duty mastic asphalt.", REPAIR_IMG));
        repository.save(i6);
    }
}
