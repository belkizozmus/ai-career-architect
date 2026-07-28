package com.aicareer.architect.dto.response;

import lombok.Data;

import java.util.ArrayList;
import java.util.List;
import java.util.Map; 

@Data
public class JobMatchResponse {
    private Integer matchScore;
    private List<String> matchingSkills;
    private List<String> missingSkills;
    private String experienceMatch;
    private Long id;
    private String educationMatch;
    private String summary;
    private List<String> recommendations;
    private List<CareerRoadmapItem> careerRoadmap = new ArrayList<>();

    private Map<String, Object> scoreBreakdown;
}