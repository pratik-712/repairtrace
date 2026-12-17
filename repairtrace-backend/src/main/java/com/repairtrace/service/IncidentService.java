
package com.repairtrace.service;

import com.repairtrace.dto.LifecycleActionRequest;
import com.repairtrace.dto.ReportRequest;
import com.repairtrace.model.Incident;
import com.repairtrace.model.TimelineEvent;
import com.repairtrace.repository.IncidentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.Instant;
import java.util.Comparator;
import java.util.List;
import java.util.UUID;

@Service
@Transactional
public class IncidentService {

    private static final double MATCH_RADIUS_METERS = 40.0;

    private final IncidentRepository incidentRepository;

    public IncidentService(IncidentRepository incidentRepository) {
        this.incidentRepository = incidentRepository;
    }

    public List<Incident> getAllIncidents() {
        return incidentRepository.findAllByOrderByCreatedAtDesc();
    }

    public Incident getIncidentById(String id) {
        return incidentRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Incident not found: " + id
                ));
    }

    // ---------------------------------------------------------
    // CITIZEN REPORT + RECURRENCE MATCHING
    // ---------------------------------------------------------

    public Incident submitCitizenReport(ReportRequest req) {

        if (req == null || req.location() == null
                || req.location().isBlank()) {
            throw new IllegalArgumentException(
                    "Incident location is required."
            );
        }

        String municipality = normalize(req.municipality());
        String category = normalize(req.category());
        String timestamp = Instant.now().toString();

        Incident matchedIncident = findBestMatch(
                req.location(),
                req.lat(),
                req.lng(),
                municipality,
                category
        );

        // Existing asset found: record recurrence.
        if (matchedIncident != null) {

            matchedIncident.setRecurrenceCount(
                    matchedIncident.getRecurrenceCount() + 1
            );

            matchedIncident.setStatus("Recurring");
            matchedIncident.setLastUpdated(timestamp);
            matchedIncident.setInsightFlag(
                    "Recurring infrastructure issue detected. "
                    + "Review previous repair history."
            );

            TimelineEvent recurrenceEvent = new TimelineEvent(
                    "EV-" + UUID.randomUUID(),
                    "RECURRENCE",
                    "Recurring issue reported",
                    timestamp,
                    "Citizen Report",
                    req.description(),
                    req.photoUrl()
            );

            matchedIncident.addTimelineEvent(recurrenceEvent);

            return incidentRepository.save(matchedIncident);
        }

        // No matching asset: create a new permanent asset record.
        Incident incident = new Incident();

        incident.setId(generateAssetId());
        incident.setMunicipality(
                req.municipality() == null
                        || req.municipality().isBlank()
                        ? "PMC"
                        : req.municipality().trim()
        );
        incident.setCategory(
                req.category() == null
                        || req.category().isBlank()
                        ? "Other"
                        : req.category().trim()
        );
        incident.setTitle(
                req.category() == null
                        || req.category().isBlank()
                        ? "Infrastructure Issue"
                        : req.category().trim()
        );
        incident.setLocation(req.location().trim());
        incident.setZone(req.zone());
        incident.setCoords(req.coords());

        // Never invent coordinates for reports without GPS data.
        incident.setLat(req.lat());
        incident.setLng(req.lng());

        incident.setStatus("Open");
        incident.setRecurrenceCount(0);
        incident.setRepairCount(0);
        incident.setCreatedAt(LocalDate.now().toString());
        incident.setLastUpdated(timestamp);
        incident.setInsightFlag("New infrastructure issue reported.");

        TimelineEvent reportEvent = new TimelineEvent(
                "EV-" + UUID.randomUUID(),
                "REPORT",
                "New citizen report submitted",
                timestamp,
                "Citizen Report",
                req.description(),
                req.photoUrl()
        );

        incident.addTimelineEvent(reportEvent);

        return incidentRepository.save(incident);
    }

    // ---------------------------------------------------------
    // REPAIR LOGGING — VERIFICATION PENDING
    // ---------------------------------------------------------

    public Incident logRepair(String id, LifecycleActionRequest req) {

        Incident incident = incidentRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Incident not found: " + id
                ));

        if (req == null) {
            throw new IllegalArgumentException(
                    "Repair details are required."
            );
        }

        String actor = req.actor() == null || req.actor().isBlank()
                ? "Maintenance Team"
                : req.actor().trim();

        String notes = req.notes() == null || req.notes().isBlank()
                ? "Repair work reported. Awaiting independent verification."
                : req.notes().trim();

        String timestamp = Instant.now().toString();

        String afterPhoto = req.afterPhotoUrl() != null
                && !req.afterPhotoUrl().isBlank()
                ? req.afterPhotoUrl()
                : req.photoUrl();

        TimelineEvent repairEvent = new TimelineEvent(
                "EV-" + UUID.randomUUID(),
                "REPAIR",
                "Repair work completed — verification pending",
                timestamp,
                actor,
                notes,
                afterPhoto
        );

        repairEvent.setVerificationStatus("PENDING");
        repairEvent.setBeforePhotoUrl(req.beforePhotoUrl());
        repairEvent.setAfterPhotoUrl(afterPhoto);

        incident.addTimelineEvent(repairEvent);

        // Count the reported repair, but do not mark it verified.
        incident.setRepairCount(incident.getRepairCount() + 1);
        incident.setStatus("Open");
        incident.setLastUpdated(timestamp);
        incident.setInsightFlag(
                "Repair reported. Independent verification pending."
        );

        return incidentRepository.save(incident);
    }

    // ---------------------------------------------------------
    // RECURRENCE LOGGING
    // ---------------------------------------------------------

    public Incident logRecurrence(
            String id,
            LifecycleActionRequest req
    ) {

        Incident incident = incidentRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Incident not found: " + id
                ));

        String actor = req == null
                || req.actor() == null
                || req.actor().isBlank()
                ? "Monitoring System"
                : req.actor().trim();

        String notes = req == null
                || req.notes() == null
                || req.notes().isBlank()
                ? "Infrastructure issue reported again."
                : req.notes().trim();

        String timestamp = Instant.now().toString();

        incident.setRecurrenceCount(
                incident.getRecurrenceCount() + 1
        );

        incident.setStatus("Recurring");
        incident.setLastUpdated(timestamp);
        incident.setInsightFlag(
                "Recurring issue detected. Previous repair history "
                + "should be reviewed."
        );

        TimelineEvent recurrenceEvent = new TimelineEvent(
                "EV-" + UUID.randomUUID(),
                "RECURRENCE",
                "Recurring infrastructure issue detected",
                timestamp,
                actor,
                notes,
                req == null ? null : req.photoUrl()
        );

        incident.addTimelineEvent(recurrenceEvent);

        return incidentRepository.save(incident);
    }

    // ---------------------------------------------------------
    // BEST MATCH: MUNICIPALITY + CATEGORY + LOCATION
    // ---------------------------------------------------------

    private Incident findBestMatch(
            String location,
            Double latitude,
            Double longitude,
            String municipality,
            String category
    ) {

        List<Incident> candidates = incidentRepository.findAll()
                .stream()
                .filter(incident ->
                        normalize(incident.getMunicipality())
                                .equals(municipality)
                )
                .filter(incident ->
                        normalize(incident.getCategory())
                                .equals(category)
                )
                .toList();

        // First check exact location-name matches.
        List<Incident> exactMatches = candidates.stream()
                .filter(incident ->
                        incident.getLocation() != null
                                && incident.getLocation().trim()
                                .equalsIgnoreCase(location.trim())
                )
                .toList();

        if (!exactMatches.isEmpty()) {

            // If GPS is available, select the nearest exact-name match.
            if (isValidCoordinates(latitude, longitude)) {
                return exactMatches.stream()
                        .filter(incident ->
                                isValidCoordinates(
                                        incident.getLat(),
                                        incident.getLng()
                                )
                        )
                        .min(Comparator.comparingDouble(incident ->
                                haversineMeters(
                                        latitude,
                                        longitude,
                                        incident.getLat(),
                                        incident.getLng()
                                )
                        ))
                        .orElse(exactMatches.get(0));
            }

            return exactMatches.get(0);
        }

        // Without GPS coordinates, do not guess a spatial match.
        if (!isValidCoordinates(latitude, longitude)) {
            return null;
        }

        // Find the nearest compatible asset within 40 metres.
        return candidates.stream()
                .filter(incident ->
                        isValidCoordinates(
                                incident.getLat(),
                                incident.getLng()
                        )
                )
                .map(incident -> new MatchCandidate(
                        incident,
                        haversineMeters(
                                latitude,
                                longitude,
                                incident.getLat(),
                                incident.getLng()
                        )
                ))
                .filter(candidate ->
                        candidate.distanceMeters() <= MATCH_RADIUS_METERS
                )
                .min(Comparator.comparingDouble(
                        MatchCandidate::distanceMeters
                ))
                .map(MatchCandidate::incident)
                .orElse(null);
    }

    // ---------------------------------------------------------
    // SAFE PERMANENT ASSET ID GENERATION
    // ---------------------------------------------------------

    private String generateAssetId() {

        String id;

        do {
            String uniquePart = UUID.randomUUID()
                    .toString()
                    .replace("-", "")
                    .substring(0, 8)
                    .toUpperCase();

            id = "RT-" + uniquePart;

        } while (incidentRepository.existsById(id));

        return id;
    }

    // ---------------------------------------------------------
    // DISTANCE + VALIDATION HELPERS
    // ---------------------------------------------------------

    private boolean isValidCoordinates(Double latitude, Double longitude) {
        return latitude != null
                && longitude != null
                && Double.isFinite(latitude)
                && Double.isFinite(longitude)
                && latitude >= -90
                && latitude <= 90
                && longitude >= -180
                && longitude <= 180;
    }

    private double haversineMeters(
            double lat1,
            double lon1,
            double lat2,
            double lon2
    ) {

        final double earthRadius = 6_371_000;

        double latDistance = Math.toRadians(lat2 - lat1);
        double lonDistance = Math.toRadians(lon2 - lon1);

        double a = Math.sin(latDistance / 2)
                * Math.sin(latDistance / 2)
                + Math.cos(Math.toRadians(lat1))
                * Math.cos(Math.toRadians(lat2))
                * Math.sin(lonDistance / 2)
                * Math.sin(lonDistance / 2);

        double c = 2 * Math.atan2(
                Math.sqrt(a),
                Math.sqrt(1 - a)
        );

        return earthRadius * c;
    }

    private String normalize(String value) {
        return value == null
                ? ""
                : value.trim().toLowerCase();
    }

    private record MatchCandidate(
            Incident incident,
            double distanceMeters
    ) {
    }
}
