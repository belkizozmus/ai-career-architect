package com.aicareer.architect.service;

import com.aicareer.architect.dto.response.DashboardStatsResponse;
import com.aicareer.architect.entity.CV;
import com.aicareer.architect.repository.CVRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class DashboardService {

    private final CVRepository cvRepository;

    public DashboardService(CVRepository cvRepository) {
        this.cvRepository = cvRepository;
    }

    public DashboardStatsResponse getDashboardStats(String email) {
        List<CV> cvList = cvRepository.findByUserEmail(email);

        long totalAnalysis = cvList.size();

        int lastScore = 0;
        LocalDateTime lastDate = null;

        if (!cvList.isEmpty()) {
            CV lastCv = cvList.get(cvList.size() - 1);
            lastScore = lastCv.getScore() != null ? lastCv.getScore() : 0;
            lastDate = lastCv.getUploadedAt();
        }

        List<Integer> scoreHistory = cvList.stream()
                .map(cv -> cv.getScore() != null ? cv.getScore() : 0)
                .toList();

        int avgScore = scoreHistory.isEmpty() ? 0 : 
            (int) Math.round((double) scoreHistory.stream().mapToInt(Integer::intValue).average().orElse(0.0));

        return DashboardStatsResponse.builder()
                .totalAnalysis(totalAnalysis)
                .lastScore(lastScore)
                .avgScore(avgScore)
                .lastAnalysisDate(lastDate)
                .scoreHistory(scoreHistory)
                .build();
    }
}