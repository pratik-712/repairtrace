package com.repairtrace.service;

import com.repairtrace.dto.LifecycleActionRequest;
import com.repairtrace.dto.ReportRequest;
import com.repairtrace.model.Incident;
import com.repairtrace.model.TimelineEvent;
import com.repairtrace.repository.IncidentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class IncidentService {

    private final IncidentRepository incidentRepository;

    public IncidentService(IncidentRepository incidentRepository) {
        this.incidentRepository = incidentRepository;
    }

    public List<Incident> getAllIncidents() {
        return incidentRepository.findAllByOrderByCreatedAtDesc();
    }

    public Incident getIncidentById(String id) {
        return incidentRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Incident not found: " + id));
    }

    /**
     * Core Spatial & Location Deduplication Engine:
     * Checks if the reported Pune/PCMC location already exists (or is within ~40 meters).
     * If matched, appends a RECURRENCE event to the existing Permanent ID instead of creating a duplicate.
     */
    @Transactional
    public Incident submitCitizenReport(ReportRequest req) {
        String today = LocalDate.now().toString();
        Optional<Incident> existingOpt = findSpatialOrLocationMatch(req.location(), req.lat(), req.lng());

        if (existingOpt.isPresent()) {
            Incident existing = existingOpt.get();
            int nextRecurrence = existing.getRecurrenceCount() + 1;
            existing.setStatus("Recurring");
            existing.setRecurrenceCount(nextRecurrence);
            existing.setLastUpdated("Just now");
            existing.setInsightFlag(
                "Recurrence #" + nextRecurrence + " detected on " + today +
                ". Location underwent " + existing.getRepairCount() + " repair(s) without lasting durability."
            );

            TimelineEvent recurrenceEvent = new TimelineEvent(
                "EV-" + UUID.randomUUID().toString().substring(0, 8),
                "RECURRENCE",
                "Recurrence #" + nextRecurrence + " Linked to " + existing.getId(),
                today,
                "Citizen Report (Backend Spatial Match)",
                req.description(),
                req.photoUrl()
            );
            existing.addTimelineEvent(recurrenceEvent);
            return incidentRepository.save(existing);
        }

        // Otherwise mint a brand-new Permanent Incident ID
        long nextNumber = 1042 + incidentRepository.count();
        String newId = "RT-" + nextNumber;
        String municipality = (req.municipality() != null && !req.municipality().isBlank())
                ? req.municipality() : "PMC";

        Incident created = new Incident();
        created.setId(newId);
        created.setMunicipality(municipality);
        created.setCategory(req.category());
        created.setTitle(req.category() + " Defect");
        created.setLocation(req.location().trim());
        created.setZone(req.zone() != null ? req.zone() : municipality + " • Field Reported Ward");
        created.setCoords(req.coords() != null ? req.coords() : req.lat() + "° N, " + req.lng() + "° E");
        created.setLat(req.lat() != null ? req.lat() : 18.5204);
        created.setLng(req.lng() != null ? req.lng() : 73.8567);
        created.setStatus("Open");
        created.setRecurrenceCount(0);
        created.setRepairCount(0);
        created.setCreatedAt(today);
        created.setLastUpdated("Just now");
        created.setInsightFlag("Newly registered " + municipality + " asset defect. Awaiting initial field repair.");

        TimelineEvent initialReport = new TimelineEvent(
            "EV-" + UUID.randomUUID().toString().substring(0, 8),
            "REPORT",
            "Initial Citizen Damage Report",
            today,
            "Citizen Submission",
            req.description(),
            req.photoUrl()
        );
        created.addTimelineEvent(initialReport);

        return incidentRepository.save(created);
    }

    @Transactional
    public Incident logRepair(String id, LifecycleActionRequest req) {
        Incident incident = getIncidentById(id);
        String today = LocalDate.now().toString();
        int updatedRepairs = incident.getRepairCount() + 1;

        incident.setStatus("Repaired");
        incident.setRepairCount(updatedRepairs);
        incident.setLastUpdated("Just now");
        incident.setInsightFlag(
            incident.getRecurrenceCount() > 0
                ? "Repair #" + updatedRepairs + " logged after " + incident.getRecurrenceCount() + " prior failure(s). Monitoring durability."
                : "Repair #" + updatedRepairs + " completed on " + today + ". Holding steady."
        );

        TimelineEvent repairEvent = new TimelineEvent(
            "EV-" + UUID.randomUUID().toString().substring(0, 8),
            "REPAIR",
            "Field Repair #" + updatedRepairs + " Recorded",
            today,
            req.actor(),
            req.notes(),
            req.photoUrl()
        );
        incident.addTimelineEvent(repairEvent);
        return incidentRepository.save(incident);
    }

    @Transactional
    public Incident logRecurrence(String id, LifecycleActionRequest req) {
        Incident incident = getIncidentById(id);
        String today = LocalDate.now().toString();
        int updatedRecurrence = incident.getRecurrenceCount() + 1;

        incident.setStatus("Recurring");
        incident.setRecurrenceCount(updatedRecurrence);
        incident.setLastUpdated("Just now");
        incident.setInsightFlag(
            "Repeat failure #" + updatedRecurrence + " logged on " + today + ". Structural root-cause inspection required."
        );

        TimelineEvent recurrenceEvent = new TimelineEvent(
            "EV-" + UUID.randomUUID().toString().substring(0, 8),
            "RECURRENCE",
            "Recurrence #" + updatedRecurrence + " Verified",
            today,
            req.actor(),
            req.notes(),
            req.photoUrl()
        );
        incident.addTimelineEvent(recurrenceEvent);
        return incidentRepository.save(incident);
    }

    private Optional<Incident> findSpatialOrLocationMatch(String location, Double lat, Double lng) {
        if (location != null && !location.isBlank()) {
            Optional<Incident> exactNameMatch = incidentRepository.findByLocationIgnoreCase(location.trim());
            if (exactNameMatch.isPresent()) {
                return exactNameMatch;
            }
        }
        // Haversine proximity check (within 40 meters)
        if (lat != null && lng != null) {
            for (Incident inc : incidentRepository.findAll()) {
                if (inc.getLat() != null && inc.getLng() != null) {
                    if (haversineMeters(lat, lng, inc.getLat(), inc.getLng()) <= 40.0) {
                        return Optional.of(inc);
                    }
                }
            }
        }
        return Optional.empty();
    }

    private double haversineMeters(double lat1, double lon1, double lat2, double lon2) {
        final double R = 6371000.0;
        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);
        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.sin(dLon / 2) * Math.sin(dLon / 2);
        return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    }
}
