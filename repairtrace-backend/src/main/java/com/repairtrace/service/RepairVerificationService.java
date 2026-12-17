
package com.repairtrace.service;

import com.repairtrace.dto.LifecycleActionRequest;
import com.repairtrace.model.Incident;
import com.repairtrace.model.TimelineEvent;
import com.repairtrace.repository.IncidentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.UUID;

@Service
public class RepairVerificationService {

    private final IncidentRepository incidentRepository;

    public RepairVerificationService(IncidentRepository incidentRepository) {
        this.incidentRepository = incidentRepository;
    }

    @Transactional
    public Incident verifyRepair(
            String incidentId,
            String eventId,
            LifecycleActionRequest request
    ) {
        if (request == null
                || request.actor() == null
                || request.actor().isBlank()) {
            throw new IllegalArgumentException(
                    "Verifier name is required."
            );
        }

        if (request.photoUrl() == null
                || request.photoUrl().isBlank()) {
            throw new IllegalArgumentException(
                    "Verification photo evidence is required."
            );
        }

        Incident incident = incidentRepository.findById(incidentId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Incident not found: " + incidentId
                ));

        TimelineEvent repairEvent = incident.getTimeline()
                .stream()
                .filter(event -> event.getEventId() != null)
                .filter(event -> event.getEventId().equals(eventId))
                .filter(event -> "REPAIR".equalsIgnoreCase(event.getType()))
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException(
                        "Repair event not found: " + eventId
                ));

        if ("VERIFIED".equalsIgnoreCase(
                repairEvent.getVerificationStatus())) {
            throw new IllegalArgumentException(
                    "This repair has already been verified."
            );
        }

        String repairActor = repairEvent.getActor() == null
                ? ""
                : repairEvent.getActor().trim();

        String verifier = request.actor().trim();

        if (!repairActor.isBlank()
                && repairActor.equalsIgnoreCase(verifier)) {
            throw new IllegalArgumentException(
                    "Independent verification required. "
                    + "The repair actor cannot verify their own work."
            );
        }

        String verifiedAt = Instant.now().toString();

        repairEvent.setVerificationStatus("VERIFIED");
        repairEvent.setVerifiedBy(verifier);
        repairEvent.setVerifiedAt(verifiedAt);
        repairEvent.setVerificationPhotoUrl(request.photoUrl());
        repairEvent.setVerificationNotes(request.notes());

        TimelineEvent verificationEvent = new TimelineEvent(
                "EV-" + UUID.randomUUID(),
                "VERIFICATION",
                "Repair independently verified",
                verifiedAt,
                verifier,
                request.notes(),
                request.photoUrl()
        );

        verificationEvent.setVerificationStatus("VERIFIED");

        incident.addTimelineEvent(verificationEvent);
        incident.setStatus("Repaired");
        incident.setLastUpdated(verifiedAt);

        return incidentRepository.save(incident);
    }
}
