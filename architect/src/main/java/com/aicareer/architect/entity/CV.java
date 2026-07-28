package com.aicareer.architect.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;
import com.fasterxml.jackson.annotation.JsonIgnore;

@Entity
@Table(name = "CVS")
@Getter 
@Setter
@NoArgsConstructor 
public class CV {

    public CV(String fileName, String filePath, String fileType, String extractedText, String aiAnalysis, Integer score, User user) {
        this.fileName = fileName;
        this.filePath = filePath;
        this.fileType = fileType;
        this.extractedText = extractedText;
        this.aiAnalysis = aiAnalysis;
        this.score = score; 
        this.user = user;
        this.uploadedAt = java.time.LocalDateTime.now();
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String fileName; 

    @Column(nullable = false)
    private String filePath; 

    @Column(nullable = false)
    private String fileType; 

    private LocalDateTime uploadedAt;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    @JsonIgnore
    private User user;

    @Column(columnDefinition = "TEXT") 
    private String extractedText;

    @Column(columnDefinition = "TEXT")
    private String aiAnalysis; 

    private Integer score;
}