package com.aicareer.architect.dto.request;

import lombok.Data;

@Data
public class StartInterviewRequest {
    private Long userId;
    private Long cvId;
    private Long jobMatchId;
}