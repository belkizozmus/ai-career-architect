package com.aicareer.architect.entity;

import com.aicareer.architect.enums.EInterviewStatus;
import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "interview_sessions")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class InterviewSession {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    @JsonIgnore
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "cv_id")
    @JsonIgnore
    private CV cv;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "job_match_id", unique = true)
    private JobMatchAnalysis jobMatch;

    private String jobTitle;

    @Enumerated(EnumType.STRING)
    private EInterviewStatus status;

    @Builder.Default
    private Integer currentQuestionCount = 0;

    @Column(columnDefinition = "TEXT")
    private String finalReportJson;

    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();
}