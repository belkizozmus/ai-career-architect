package com.aicareer.architect.dto.response;

import com.aicareer.architect.enums.EEstimatedDifficulty;
import com.aicareer.architect.enums.ERoadmapStatus;

import lombok.Data;

@Data
public class CareerRoadmapItem {
    private String title;
    
    private ERoadmapStatus status; 
    
    private Integer priority;
    private String reason;
    
    private EEstimatedDifficulty estimatedDifficulty; 
    
    private String estimatedLearningTime;
    private String nextStep;
}