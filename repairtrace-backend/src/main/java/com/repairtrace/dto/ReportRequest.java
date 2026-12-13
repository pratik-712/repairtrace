package com.repairtrace.dto;

public record ReportRequest(
    String category,
    String location,
    String municipality,
    String zone,
    String coords,
    Double lat,
    Double lng,
    String description,
    String photoUrl
) {}
