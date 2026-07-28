package com.aicareer.architect.service;

import com.aicareer.architect.entity.CV;
import com.aicareer.architect.entity.JobMatchAnalysis;
import com.aicareer.architect.entity.InterviewMessage;
import com.aicareer.architect.entity.InterviewSession;
import com.aicareer.architect.enums.EInterviewStatus;
import com.aicareer.architect.enums.EMessageRole;
import com.aicareer.architect.repository.CVRepository;
import com.aicareer.architect.repository.JobMatchRepository;
import com.aicareer.architect.repository.InterviewMessageRepository;
import com.aicareer.architect.repository.InterviewSessionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class InterviewService {

    private final InterviewSessionRepository sessionRepository;
    private final InterviewMessageRepository messageRepository;
    private final CVRepository cvRepository; 
    private final JobMatchRepository jobMatchRepository; 
    private final AiService aiService;

    @Transactional
    public InterviewSession startInterview(String userEmail, Long cvId, Long jobMatchId) {
        System.out.println("cvId = " + cvId);
        System.out.println("jobMatchId = " + jobMatchId);
        System.out.println("exists = " + jobMatchRepository.existsById(jobMatchId));
        
        CV cv = cvRepository.findById(cvId)
                .orElseThrow(() -> new RuntimeException("CV bulunamadı!"));
       

        JobMatchAnalysis jobMatch = jobMatchRepository.findById(jobMatchId)
        .orElseThrow(() -> new RuntimeException("İş İlanı analizi bulunamadı!"));

        if (!jobMatch.getUser().getEmail().equals(userEmail)) {
            throw new RuntimeException("Bu iş ilanı analizi size ait değil!");
        }

        InterviewSession session = InterviewSession.builder()
                .status(EInterviewStatus.IN_PROGRESS)
                .currentQuestionCount(0)
                .cv(cv)
                .jobMatch(jobMatch)
                .build();
        
        session = sessionRepository.save(session);

        String firstAiResponse = aiService.startInterviewQuestion(cv.getExtractedText(), jobMatch.getJobDescription());
        
        InterviewMessage aiMessage = InterviewMessage.builder()
                .session(session)
                .role(EMessageRole.AI)
                .content(firstAiResponse)
                .build();
                
        messageRepository.save(aiMessage);

        return session;
    }

    @Transactional
    public InterviewMessage processUserAnswer(Long sessionId, String userResponse) {
        InterviewSession session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new RuntimeException("Mülakat oturumu bulunamadı!"));

        if (session.getStatus() != EInterviewStatus.IN_PROGRESS) {
            throw new RuntimeException("Bu mülakat tamamlanmıştır. Yeni cevap gönderemezsiniz.");
        }
        
        InterviewMessage userMessage = InterviewMessage.builder()
                .session(session)
                .role(EMessageRole.USER)
                .content(userResponse)
                .build();
        messageRepository.save(userMessage);
        
        session.setCurrentQuestionCount(session.getCurrentQuestionCount() + 1);

        String cvText = session.getCv().getExtractedText();
        String jobDesc = session.getJobMatch().getJobDescription();
        
        List<InterviewMessage> history = messageRepository.findBySessionIdOrderBySentAtAsc(sessionId);
        String transcript = buildTranscript(history);
        
        if (session.getCurrentQuestionCount() > 3) {
            
            String reportJson = aiService.generateInterviewReport(cvText, jobDesc, transcript);
            
            session.setFinalReportJson(reportJson);
            session.setStatus(EInterviewStatus.COMPLETED); 
            sessionRepository.save(session);
            
            InterviewMessage completionMessage = InterviewMessage.builder()
                    .session(session)
                    .role(EMessageRole.SYSTEM)
                    .content("Mülakat tamamlandı. Uzman değerlendirme raporunuz başarıyla oluşturuldu. Sonuç ekranına yönlendiriliyorsunuz...")
                    .build();
                    
            return messageRepository.save(completionMessage);
        }

        String aiNextQuestion = aiService.generateNextQuestion(cvText, jobDesc, transcript); 
        
        InterviewMessage aiMessage = InterviewMessage.builder()
                .session(session)
                .role(EMessageRole.AI)
                .content(aiNextQuestion)
                .build();
                
        sessionRepository.save(session); 
        return messageRepository.save(aiMessage);
    }

    public String getFinalReport(Long sessionId) {
        InterviewSession session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new RuntimeException("Oturum bulunamadı!"));

        if (session.getStatus() != EInterviewStatus.COMPLETED) {
            throw new RuntimeException("Mülakat henüz tamamlanmadı!");
        }

        return session.getFinalReportJson();
    }

    public List<InterviewMessage> getInterviewMessages(Long sessionId) {
        return messageRepository.findBySessionIdOrderBySentAtAsc(sessionId);
    }

    private String buildTranscript(List<InterviewMessage> history) {
        StringBuilder transcript = new StringBuilder();
        for (InterviewMessage msg : history) {
            if (msg.getRole() != EMessageRole.SYSTEM) { 
                String roleName = msg.getRole() == EMessageRole.AI ? "İnsan Kaynakları Uzmanı" : "Aday";
                transcript.append(roleName).append(": ").append(msg.getContent()).append("\n\n");
            }
        }
        return transcript.toString();
    }
}