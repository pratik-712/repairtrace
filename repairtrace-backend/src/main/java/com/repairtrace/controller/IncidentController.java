
package com.repairtrace.controller;

import com.repairtrace.config.DataSeeder;
import com.repairtrace.dto.LifecycleActionRequest;
import com.repairtrace.dto.ReportRequest;
import com.repairtrace.model.Incident;
import com.repairtrace.service.IncidentService;
import com.repairtrace.service.RepairVerificationService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/incidents")
public class IncidentController {

    private final IncidentService incidentService;
    private final DataSeeder dataSeeder;
    private final RepairVerificationService repairVerificationService;

    public IncidentController(
            IncidentService incidentService,
            DataSeeder dataSeeder,
            RepairVerificationService repairVerificationService
    ) {
        this.incidentService = incidentService;
        this.dataSeeder = dataSeeder;
        this.repairVerificationService = repairVerificationService;
    }

    @GetMapping
    public List<Incident> getAllIncidents() {
        return incidentService.getAllIncidents();
    }

    @GetMapping("/{id}")
    public Incident getIncidentById(@PathVariable String id) {
        return incidentService.getIncidentById(id);
    }

    @PostMapping("/report")
    public Incident submitCitizenReport(
            @RequestBody ReportRequest request
    ) {
        return incidentService.submitCitizenReport(request);
    }

    @PostMapping("/{id}/repairs")
    public Incident logRepair(
            @PathVariable String id,
            @RequestBody LifecycleActionRequest request
    ) {
        return incidentService.logRepair(id, request);
    }

    @PostMapping("/{id}/recurrences")
    public Incident logRecurrence(
            @PathVariable String id,
            @RequestBody LifecycleActionRequest request
    ) {
        return incidentService.logRecurrence(id, request);
    }

    @PostMapping("/{id}/repairs/{eventId}/verify")
    public ResponseEntity<Incident> verifyRepair(
            @PathVariable String id,
            @PathVariable String eventId,
            @RequestBody LifecycleActionRequest request
    ) {
        Incident incident = repairVerificationService.verifyRepair(
                id,
                eventId,
                request
        );

        return ResponseEntity.ok(incident);
    }

    @PostMapping("/reset")
    public ResponseEntity<List<Incident>> resetDemoData() {
        dataSeeder.resetAndSeed();
        return ResponseEntity.ok(incidentService.getAllIncidents());
    }
}
