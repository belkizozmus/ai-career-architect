package com.aicareer.architect.repository;

import com.aicareer.architect.entity.JobMatchAnalysis;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface JobMatchRepository extends JpaRepository<JobMatchAnalysis, Long> {
    List<JobMatchAnalysis> findByUserEmailOrderByAnalysisDateDesc(String email);
    Optional<JobMatchAnalysis> findByIdAndUserEmail(Long id, String email);
}