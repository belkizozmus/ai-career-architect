package com.aicareer.architect.controller;

import com.aicareer.architect.dto.request.StartInterviewRequest;
import com.aicareer.architect.dto.request.UserReplyRequest;
import com.aicareer.architect.entity.InterviewMessage;
import com.aicareer.architect.entity.InterviewSession;
import com.aicareer.architect.service.InterviewService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;

import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/interviews")
@RequiredArgsConstructor
public class InterviewController {

    private final InterviewService interviewService;

    @PostMapping("/start")
    public ResponseEntity<?> startInterview(@RequestBody Map<String, Long> request,
                                            Authentication authentication) {

        System.out.println(request);

        String userEmail = authentication.getName();

        Long cvId = request.get("cvId");
        Long jobMatchId = request.get("jobMatchId");

        System.out.println("cvId = " + cvId);
        System.out.println("jobMatchId = " + jobMatchId);

        InterviewSession session =
                interviewService.startInterview(userEmail, cvId, jobMatchId);

        return ResponseEntity.ok(session);
    }

    @PostMapping("/{sessionId}/reply")
    public ResponseEntity<InterviewMessage> sendReply(
            @PathVariable Long sessionId, 
            @RequestBody UserReplyRequest request) {
            
        InterviewMessage nextMessage = interviewService.processUserAnswer(sessionId, request.getAnswer());
        return ResponseEntity.ok(nextMessage);
    }

    @GetMapping("/{sessionId}/report")
    public ResponseEntity<String> getFinalReport(@PathVariable Long sessionId) {
        String reportJson = interviewService.getFinalReport(sessionId);
        return ResponseEntity.ok(reportJson);
    }

    @GetMapping("/{sessionId}/messages")
    public ResponseEntity<List<InterviewMessage>> getMessages(@PathVariable Long sessionId) {
        List<InterviewMessage> messages = interviewService.getInterviewMessages(sessionId);
        return ResponseEntity.ok(messages);
    }



}