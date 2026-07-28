package com.aicareer.architect.controller;

import com.aicareer.architect.dto.request.JobMatchRequest;
import com.aicareer.architect.dto.response.JobMatchHistoryResponse;
import com.aicareer.architect.dto.response.JobMatchResponse;
import com.aicareer.architect.service.JobMatchService;

import lombok.RequiredArgsConstructor;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/job-match")
@RequiredArgsConstructor
public class JobMatchController {

    private final JobMatchService jobMatchService;

    @PostMapping("/{cvId}")
    public ResponseEntity<JobMatchResponse> matchJob(@PathVariable Long cvId, @RequestBody JobMatchRequest request, Principal principal) {
        return ResponseEntity.ok(jobMatchService.analyzeAndSave(cvId, request.getJobDescription(), principal.getName()));
    }

    @GetMapping("/history")
    public ResponseEntity<List<JobMatchHistoryResponse>> getHistory(Principal principal) {
        return ResponseEntity.ok(jobMatchService.getUserHistory(principal.getName()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<JobMatchResponse> getAnalysis(@PathVariable Long id, Principal principal) {
        return ResponseEntity.ok(jobMatchService.getAnalysisById(id, principal.getName()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteJobMatchAnalysis(@PathVariable Long id, Principal principal) {
        jobMatchService.deleteJobMatchAnalysis(id, principal.getName());
        return ResponseEntity.ok().build();
    }
}