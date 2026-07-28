package com.aicareer.architect.controller;

import com.aicareer.architect.entity.CV;
import com.aicareer.architect.service.CVService;
import com.aicareer.architect.service.DashboardService;

import com.aicareer.architect.repository.CVRepository;
import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;



@RestController
@RequestMapping("/api/cv")
@CrossOrigin(origins = "http://localhost:5173")
public class CVController {

    private final CVService cvService;
    private final DashboardService dashboardService;
    private final CVRepository cvRepository;
    public CVController(CVService cvService, DashboardService dashboardService, CVRepository cvRepository) {
        this.cvService = cvService;
        this.dashboardService = dashboardService;
        this.cvRepository = cvRepository;
    }

    
    @PostMapping("/upload")
    public ResponseEntity<?> uploadCV(@RequestParam("file") MultipartFile file) {
        try {
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            String currentUserEmail = authentication.getName();

            CV savedCV = cvService.uploadCV(file, currentUserEmail);
            return ResponseEntity.ok(savedCV.getAiAnalysis());
            
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("CV analiz edilirken hata oluştu: " + e.getMessage());
        }
    }

    @GetMapping("/list")
    public ResponseEntity<?> getUserCvs() {
        try {
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            String currentUserEmail = authentication.getName();

            return ResponseEntity.ok(dashboardService.getDashboardStats(currentUserEmail));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Geçmiş CV'ler alınırken hata oluştu: " + e.getMessage());
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getCvDetails(@PathVariable Long id) {
        try {
            org.springframework.security.core.Authentication authentication = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
            String currentUserEmail = authentication.getName();
            
            CV cv = cvService.getCvById(id, currentUserEmail);
            return ResponseEntity.ok(cv);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteCv(@PathVariable Long id) {
        try {
            org.springframework.security.core.Authentication authentication = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
            String currentUserEmail = authentication.getName();
            
            cvService.deleteCv(id, currentUserEmail);
            return ResponseEntity.ok("CV başarıyla sistemden silindi.");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Hata: " + e.getMessage());
        }
    }

    @GetMapping("/all")
    public ResponseEntity<?> getAllUserCvs() {
        try {
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            String currentUserEmail = authentication.getName();

            List<CV> userCvs = cvRepository.findByUserEmail(currentUserEmail);
            return ResponseEntity.ok(userCvs);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("CV listesi alınırken hata oluştu: " + e.getMessage());
        }
    }

}