package com.aicareer.architect.repository;

import com.aicareer.architect.entity.InterviewSession;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface InterviewSessionRepository extends JpaRepository<InterviewSession, Long> {

    boolean existsByJobMatchId(Long jobMatchId);

    List<InterviewSession> findByJobMatchId(Long jobMatchId);

}