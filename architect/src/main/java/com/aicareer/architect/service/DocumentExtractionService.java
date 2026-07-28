package com.aicareer.architect.service;

import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.apache.poi.xwpf.extractor.XWPFWordExtractor;
import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.springframework.stereotype.Service;

import java.io.File;
import java.io.FileInputStream;
import java.io.IOException;

@Service
public class DocumentExtractionService {

    public String extractTextFromFile(String filePath) {
        File file = new File(filePath);

        if (!file.exists()) {
            return "Hata: Dosya bulunamadı.";
        }

        String lowerCaseFilePath = filePath.toLowerCase();

        if (lowerCaseFilePath.endsWith(".pdf")) {
            return extractTextFromPdf(file);
        } 
        else if (lowerCaseFilePath.endsWith(".docx")) {
            return extractTextFromDocx(file);
        } 
        else {
            return "Hata: Yalnızca PDF ve DOCX formatları desteklenmektedir.";
        }
    }

    private String extractTextFromPdf(File file) {
        try (PDDocument document = PDDocument.load(file)) {
            PDFTextStripper pdfStripper = new PDFTextStripper();
            return pdfStripper.getText(document);
        } catch (IOException e) {
            System.err.println("PDF okunurken hata: " + e.getMessage());
            return "PDF metin okuma hatası.";
        }
    }

    private String extractTextFromDocx(File file) {
        try (FileInputStream fis = new FileInputStream(file);
             XWPFDocument document = new XWPFDocument(fis);
             XWPFWordExtractor extractor = new XWPFWordExtractor(document)) {
             
            return extractor.getText();
        } catch (IOException e) {
            System.err.println("DOCX okunurken hata: " + e.getMessage());
            return "DOCX metin okuma hatası.";
        }
    }
}