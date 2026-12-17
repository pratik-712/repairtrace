
package com.repairtrace.dto;

public record LifecycleActionRequest(
        String actor,
        String notes,
        String photoUrl,
        String beforePhotoUrl,
        String afterPhotoUrl
) {
}
