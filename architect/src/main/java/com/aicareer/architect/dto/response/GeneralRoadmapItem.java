package com.aicareer.architect.dto.response;

import com.aicareer.architect.enums.EItemPriority;
import com.aicareer.architect.enums.EItemStatus;

import lombok.Data;

@Data
public class GeneralRoadmapItem {
    private String title;
    private String description;
    private String reason;
    private EItemPriority priority;
    private String estimatedDuration;
    private EItemStatus status;
}