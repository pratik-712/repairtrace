package com.repairtrace.controller;

import com.repairtrace.config.DataSeeder;
import com.repairtrace.dto.LifecycleActionRequest;
import com.repairtrace.dto.ReportRequest;
import com.repairtrace.model.Incident;
import com.repairtrace.service.IncidentService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/incidents")
public class IncidentController {

    private final IncidentService incidentService;
    private final DataSeeder dataSeeder;

    public IncidentController(IncidentService incidentService, DataSeeder dataSeeder) {
        this.incidentService = incidentService;
        this.dataSeeder = dataSeeder;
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
    public Incident submitCitizenReport(@RequestBody ReportRequest request) {
        return incidentService.submitCitizenReport(request);
    }

    @PostMapping("/{id}/repairs")
    public Incident logRepair(@PathVariable String id, @RequestBody LifecycleActionRequest request) {
        return incidentService.logRepair(id, request);
    }

    @PostMapping("/{id}/recurrences")
    public Incident logRecurrence(@PathVariable String id, @RequestBody LifecycleActionRequest request) {
        return incidentService.logRecurrence(id, request);
    }

    @PostMapping("/reset")
    public ResponseEntity<List<Incident>> resetDemoData() {
        dataSeeder.resetAndSeed();
        return ResponseEntity.ok(incidentService.getAllIncidents());
    }
}
