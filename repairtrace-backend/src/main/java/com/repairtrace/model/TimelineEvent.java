package com.repairtrace.model;

import com.fasterxml.jackson.annotation.JsonBackReference;
import jakarta.persistence.*;

@Entity
@Table(name = "timeline_events")
public class TimelineEvent {

    @Id
    private String eventId;

    private String type; // REPORT, REPAIR, RECURRENCE
    private String title;
    private String date;
    private String actor;

    @Column(length = 1000)
    private String notes;

    @Lob
    @Column(columnDefinition = "TEXT")
    private String photoUrl;

    private int sequenceOrder;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "incident_id")
    @JsonBackReference
    private Incident incident;

    public TimelineEvent() {}

    public TimelineEvent(String eventId, String type, String title, String date, String actor, String notes, String photoUrl) {
        this.eventId = eventId;
        this.type = type;
        this.title = title;
        this.date = date;
        this.actor = actor;
        this.notes = notes;
        this.photoUrl = photoUrl;
    }

    // Getters & Setters
    public String getEventId() { return eventId; }
    public void setEventId(String eventId) { this.eventId = eventId; }

    public String getType() { return type; }
    public void setType(String type) { this.type = type; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getDate() { return date; }
    public void setDate(String date) { this.date = date; }

    public String getActor() { return actor; }
    public void setActor(String actor) { this.actor = actor; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }

    public String getPhotoUrl() { return photoUrl; }
    public void setPhotoUrl(String photoUrl) { this.photoUrl = photoUrl; }

    public int getSequenceOrder() { return sequenceOrder; }
    public void setSequenceOrder(int sequenceOrder) { this.sequenceOrder = sequenceOrder; }

    public Incident getIncident() { return incident; }
    public void setIncident(Incident incident) { this.incident = incident; }
}
