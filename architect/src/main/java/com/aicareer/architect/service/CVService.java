package com.aicareer.architect.service;

import com.aicareer.architect.entity.CV;
import com.aicareer.architect.entity.User;
import com.aicareer.architect.repository.CVRepository;
import com.aicareer.architect.repository.UserRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.util.List;

@Service
public class CVService {

    private final FileStorageService fileStorageService;
    private final DocumentExtractionService documentExtractionService;
    private final AiService aiService; 
    private final CVRepository cvRepository;
    private final UserRepository userRepository;
    private final ObjectMapper objectMapper;

    public CVService(
        FileStorageService fileStorageService,
        DocumentExtractionService documentExtractionService,
        AiService aiService,
        CVRepository cvRepository,
        UserRepository userRepository,
        ObjectMapper objectMapper) {
        this.fileStorageService = fileStorageService;
        this.documentExtractionService = documentExtractionService;
        this.aiService = aiService;
        this.cvRepository = cvRepository;
        this.userRepository = userRepository;
        this.objectMapper = objectMapper;
    }

    public CV uploadCV(MultipartFile file, String email) throws Exception {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Kullanıcı bulunamadı"));

        
        String filePath = fileStorageService.saveFile(file);

        String extractedText = documentExtractionService.extractTextFromFile(filePath);

        if (extractedText.startsWith("Hata:")) {
            throw new RuntimeException("Dosya okuma başarısız oldu: " + extractedText);
        }

        String aiResult = aiService.analyzeCV(extractedText);
        Integer score = extractScoreFromJson(aiResult);

        CV cv = new CV(file.getOriginalFilename(), filePath, file.getContentType(), extractedText, aiResult, score, user);
        
        return cvRepository.save(cv);
    }

    private Integer extractScoreFromJson(String jsonAnalysis) {
        if (jsonAnalysis == null || jsonAnalysis.trim().isEmpty()) return null;
        
        try {
            String cleanJson = jsonAnalysis.replaceAll("(?s)```json\\s*", "").replaceAll("(?s)\\s*```", "").trim();
            JsonNode rootNode = objectMapper.readTree(cleanJson);
            
            if (rootNode.has("score") && !rootNode.get("score").isNull()) {
                return rootNode.get("score").asInt();
            }
        } catch (Exception e) {
            System.err.println("JSON ayrıştırma hatası (Skor bulunamadı): " + e.getMessage());
        }
        return null; 
    }


    public CV getCvById(Long id, String email) {
        return cvRepository.findByIdAndUserEmail(id, email)
                .orElseThrow(() -> new RuntimeException("CV bulunamadı veya bu CV'yi görüntüleme yetkiniz yok!"));
    }

    public void deleteCv(Long id, String email) {
        CV cv = getCvById(id, email); 
        
        try {
            if (cv.getFilePath() != null) {
                java.nio.file.Path path = java.nio.file.Paths.get(cv.getFilePath());
                java.nio.file.Files.deleteIfExists(path);
            }
        } catch (IOException e) {
            System.err.println("Fiziksel dosya silinirken hata oluştu: " + e.getMessage());
        }

        cvRepository.delete(cv);
    }
}