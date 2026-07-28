package com.aicareer.architect.dto.response;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class JobMatchHistoryResponse {
    private Long id;
    private String cvFileName;
    private Integer matchScore;
    private LocalDateTime analysisDate;
    private String jobSnippet;
    private Long sessionId;
    private Integer interviewScore;
    private String interviewStatus;
}