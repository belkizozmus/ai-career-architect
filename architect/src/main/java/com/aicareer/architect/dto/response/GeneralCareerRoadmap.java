package com.aicareer.architect.dto.response;

import lombok.Data;
import java.util.List;

@Data
public class GeneralCareerRoadmap {
    private String profession;
    private String currentLevel;
    private String overallGoal;
    private Integer progressEstimate;
    private List<GeneralRoadmapCategory> categories;
}