package com.aicareer.architect.repository;

import com.aicareer.architect.entity.InterviewMessage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface InterviewMessageRepository extends JpaRepository<InterviewMessage, Long> {
    List<InterviewMessage> findBySessionIdOrderBySentAtAsc(Long sessionId);
    
    void deleteBySessionId(Long sessionId);
}