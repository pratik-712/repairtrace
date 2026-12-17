
package com.repairtrace.model;

import com.fasterxml.jackson.annotation.JsonBackReference;
import jakarta.persistence.*;

@Entity
@Table(name = "timeline_events")
public class TimelineEvent {

    @Id
    private String eventId;

    private String type;

    private String title;

    private String date;

    private String actor;

    @Column(length = 2000)
    private String notes;

    @Lob
    @Column(columnDefinition = "TEXT")
    private String photoUrl;

    // Repair evidence
    @Lob
    @Column(columnDefinition = "TEXT")
    private String beforePhotoUrl;

    @Lob
    @Column(columnDefinition = "TEXT")
    private String afterPhotoUrl;

    @Lob
    @Column(columnDefinition = "TEXT")
    private String verificationPhotoUrl;

    // Verification audit details
    private String verificationStatus;

    private String verifiedBy;

    private String verifiedAt;

    @Column(length = 2000)
    private String verificationNotes;

    private Integer sequenceOrder;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "incident_id")
    @JsonBackReference
    private Incident incident;

    public TimelineEvent() {
    }

    // Existing constructor retained for backward compatibility.
    public TimelineEvent(
            String eventId,
            String type,
            String title,
            String date,
            String actor,
            String notes,
            String photoUrl
    ) {
        this.eventId = eventId;
        this.type = type;
        this.title = title;
        this.date = date;
        this.actor = actor;
        this.notes = notes;
        this.photoUrl = photoUrl;
        this.verificationStatus = "UNVERIFIED";
    }

    public String getEventId() {
        return eventId;
    }

    public void setEventId(String eventId) {
        this.eventId = eventId;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getDate() {
        return date;
    }

    public void setDate(String date) {
        this.date = date;
    }

    public String getActor() {
        return actor;
    }

    public void setActor(String actor) {
        this.actor = actor;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }

    public String getPhotoUrl() {
        return photoUrl;
    }

    public void setPhotoUrl(String photoUrl) {
        this.photoUrl = photoUrl;
    }

    public String getBeforePhotoUrl() {
        return beforePhotoUrl;
    }

    public void setBeforePhotoUrl(String beforePhotoUrl) {
        this.beforePhotoUrl = beforePhotoUrl;
    }

    public String getAfterPhotoUrl() {
        return afterPhotoUrl;
    }

    public void setAfterPhotoUrl(String afterPhotoUrl) {
        this.afterPhotoUrl = afterPhotoUrl;
    }

    public String getVerificationPhotoUrl() {
        return verificationPhotoUrl;
    }

    public void setVerificationPhotoUrl(String verificationPhotoUrl) {
        this.verificationPhotoUrl = verificationPhotoUrl;
    }

    public String getVerificationStatus() {
        return verificationStatus;
    }

    public void setVerificationStatus(String verificationStatus) {
        this.verificationStatus = verificationStatus;
    }

    public String getVerifiedBy() {
        return verifiedBy;
    }

    public void setVerifiedBy(String verifiedBy) {
        this.verifiedBy = verifiedBy;
    }

    public String getVerifiedAt() {
        return verifiedAt;
    }

    public void setVerifiedAt(String verifiedAt) {
        this.verifiedAt = verifiedAt;
    }

    public String getVerificationNotes() {
        return verificationNotes;
    }

    public void setVerificationNotes(String verificationNotes) {
        this.verificationNotes = verificationNotes;
    }

    public Integer getSequenceOrder() {
        return sequenceOrder;
    }

    public void setSequenceOrder(Integer sequenceOrder) {
        this.sequenceOrder = sequenceOrder;
    }

    public Incident getIncident() {
        return incident;
    }

    public void setIncident(Incident incident) {
        this.incident = incident;
    }
}
