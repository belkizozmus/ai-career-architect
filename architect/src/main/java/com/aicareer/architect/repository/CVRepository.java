package com.aicareer.architect.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.aicareer.architect.entity.CV;
import java.util.List;
import java.util.Optional;

@Repository
public interface CVRepository extends JpaRepository<CV, Long> {
    List<CV> findByUserId(Long userId);
    List<CV> findByUserEmail(String email);

    Optional<CV> findByIdAndUserEmail(Long id, String email);
}