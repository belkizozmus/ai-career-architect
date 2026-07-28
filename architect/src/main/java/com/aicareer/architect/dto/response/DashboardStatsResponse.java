package com.aicareer.architect.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DashboardStatsResponse {
    private long totalAnalysis;
    private int lastScore;
    private int avgScore;
    private LocalDateTime lastAnalysisDate;
    
    private List<Integer> scoreHistory; 
}