package com.repairtrace.model;

import com.fasterxml.jackson.annotation.JsonManagedReference;
import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "incidents")
public class Incident {

    @Id
    private String id; // Permanent Asset ID e.g. RT-1042

    private String municipality; // PMC or PCMC
    private String category;
    private String title;

    @Column(nullable = false)
    private String location;

    private String zone;
    private String coords;
    private Double lat;
    private Double lng;

    private String status; // Open, Repaired, Recurring
    private int recurrenceCount;
    private int repairCount;
    private String createdAt;
    private String lastUpdated;

    @Column(length = 1000)
    private String insightFlag;

    @OneToMany(mappedBy = "incident", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    @OrderBy("sequenceOrder ASC")
    @JsonManagedReference
    private List<TimelineEvent> timeline = new ArrayList<>();

    public Incident() {}

    public void addTimelineEvent(TimelineEvent event) {
        event.setIncident(this);
        event.setSequenceOrder(this.timeline.size() + 1);
        this.timeline.add(event);
    }

    // Getters & Setters
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getMunicipality() { return municipality; }
    public void setMunicipality(String municipality) { this.municipality = municipality; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }

    public String getZone() { return zone; }
    public void setZone(String zone) { this.zone = zone; }

    public String getCoords() { return coords; }
    public void setCoords(String coords) { this.coords = coords; }

    public Double getLat() { return lat; }
    public void setLat(Double lat) { this.lat = lat; }

    public Double getLng() { return lng; }
    public void setLng(Double lng) { this.lng = lng; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public int getRecurrenceCount() { return recurrenceCount; }
    public void setRecurrenceCount(int recurrenceCount) { this.recurrenceCount = recurrenceCount; }

    public int getRepairCount() { return repairCount; }
    public void setRepairCount(int repairCount) { this.repairCount = repairCount; }

    public String getCreatedAt() { return createdAt; }
    public void setCreatedAt(String createdAt) { this.createdAt = createdAt; }

    public String getLastUpdated() { return lastUpdated; }
    public void setLastUpdated(String lastUpdated) { this.lastUpdated = lastUpdated; }

    public String getInsightFlag() { return insightFlag; }
    public void setInsightFlag(String insightFlag) { this.insightFlag = insightFlag; }

    public List<TimelineEvent> getTimeline() { return timeline; }
    public void setTimeline(List<TimelineEvent> timeline) { this.timeline = timeline; }
}
