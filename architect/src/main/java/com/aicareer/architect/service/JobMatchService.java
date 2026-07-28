package com.aicareer.architect.service;

import com.aicareer.architect.dto.response.JobMatchHistoryResponse;
import com.aicareer.architect.dto.response.JobMatchResponse;
import com.aicareer.architect.entity.CV;
import com.aicareer.architect.entity.InterviewSession;
import com.aicareer.architect.entity.JobMatchAnalysis;
import com.aicareer.architect.repository.CVRepository;
import com.aicareer.architect.repository.InterviewMessageRepository;
import com.aicareer.architect.repository.InterviewSessionRepository;
import com.aicareer.architect.repository.JobMatchRepository;
import com.fasterxml.jackson.databind.ObjectMapper;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import jakarta.transaction.Transactional;

import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class JobMatchService {

    private final JobMatchRepository jobMatchRepository;
    private final CVRepository cvRepository;
    private final AiService aiService;
    private final ObjectMapper objectMapper;
    private final InterviewSessionRepository interviewSessionRepository;
    private final InterviewMessageRepository interviewMessageRepository; 
    private static final Logger logger = LoggerFactory.getLogger(JobMatchService.class);

    public JobMatchService(
    JobMatchRepository jobMatchRepository,
    CVRepository cvRepository,
    AiService aiService,
    ObjectMapper objectMapper,
    InterviewSessionRepository interviewSessionRepository,
    InterviewMessageRepository interviewMessageRepository
) {
    this.jobMatchRepository = jobMatchRepository;
    this.cvRepository = cvRepository;
    this.aiService = aiService;
    this.objectMapper = objectMapper;
    this.interviewSessionRepository = interviewSessionRepository;
    this.interviewMessageRepository = interviewMessageRepository;
}
    
    public JobMatchResponse analyzeAndSave(Long cvId, String jobDescription, String email) {
        CV cv = cvRepository.findByIdAndUserEmail(cvId, email)
                .orElseThrow(() -> new RuntimeException("CV bulunamadı!"));

        String aiResponseJson = aiService.analyzeJobMatch(cv.getExtractedText(), jobDescription);

        if (aiResponseJson == null) {
            throw new RuntimeException("Yapay zekâ sunucusuna ulaşılamadı veya anlık kota aşıldı. Lütfen 1 dakika bekleyip tekrar deneyin.");
        }

        try {
            String cleanJson = aiResponseJson.replaceAll("(?s)```json\\s*", "").replaceAll("(?s)\\s*```", "").trim();
            JobMatchResponse parsedResponse = objectMapper.readValue(cleanJson, JobMatchResponse.class);

            JobMatchAnalysis analysis = new JobMatchAnalysis();
            analysis.setCv(cv);
            analysis.setUser(cv.getUser());
            analysis.setJobDescription(jobDescription);
            analysis.setMatchScore(parsedResponse.getMatchScore());
            analysis.setAiAnalysisResult(cleanJson); 
            
            if (parsedResponse.getCareerRoadmap() != null) {
                String roadmapJson = objectMapper.writeValueAsString(parsedResponse.getCareerRoadmap());
                analysis.setCareerRoadmapJson(roadmapJson);
            } else {
                analysis.setCareerRoadmapJson("[]"); 
            }

            jobMatchRepository.save(analysis);
            
            parsedResponse.setId(analysis.getId());
            return parsedResponse;

        } catch (Exception e) {
            logger.error("Job Match analizi işlenirken hata oluştu.", e);
            throw new RuntimeException("Yapay zekâ yanıtı işlenemedi.");
        }
    }

    public List<JobMatchHistoryResponse> getUserHistory(String email) {
        return jobMatchRepository.findByUserEmailOrderByAnalysisDateDesc(email).stream().map(analysis -> {
            JobMatchHistoryResponse dto = new JobMatchHistoryResponse();
            dto.setId(analysis.getId());
            dto.setCvFileName(analysis.getCv().getFileName());
            dto.setMatchScore(analysis.getMatchScore());
            dto.setAnalysisDate(analysis.getAnalysisDate());
            
            String desc = analysis.getJobDescription();
            dto.setJobSnippet(desc.length() > 60 ? desc.substring(0, 60) + "..." : desc);
            

            List<InterviewSession> sessions = interviewSessionRepository.findByJobMatchId(analysis.getId());
            if (sessions != null && !sessions.isEmpty()) {
                InterviewSession latestSession = sessions.get(sessions.size() - 1); 
                dto.setSessionId(latestSession.getId());
                
                if (latestSession.getStatus() != null) {
                    dto.setInterviewStatus(latestSession.getStatus().name());
                }
            }

            return dto;
        }).collect(Collectors.toList());
    }

    public JobMatchResponse getAnalysisById(Long id, String email) {
        JobMatchAnalysis analysis = jobMatchRepository.findByIdAndUserEmail(id, email)
                .orElseThrow(() -> new RuntimeException("Analiz bulunamadı veya yetkiniz yok."));

        try {
            JobMatchResponse response = objectMapper.readValue(analysis.getAiAnalysisResult(), JobMatchResponse.class);
            response.setId(analysis.getId());
            return response;
        } catch (Exception e) {
            throw new RuntimeException("Kayıtlı analiz verisi okunamadı.");
        }
    }

    @Transactional
    public void deleteJobMatchAnalysis(Long id, String userEmail) {

        JobMatchAnalysis analysis = jobMatchRepository
                .findByIdAndUserEmail(id, userEmail)
                .orElseThrow(() -> new RuntimeException("Analiz bulunamadı veya silme yetkiniz yok."));

        List<InterviewSession> sessions = interviewSessionRepository.findByJobMatchId(id);

        if (sessions != null && !sessions.isEmpty()) {
            for (InterviewSession session : sessions) {
                interviewMessageRepository.deleteBySessionId(session.getId());
            }
            interviewSessionRepository.deleteAll(sessions);
        }

        jobMatchRepository.delete(analysis);
    }
}