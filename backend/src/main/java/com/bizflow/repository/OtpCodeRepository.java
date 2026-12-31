package com.bizflow.repository;

import com.bizflow.entity.OtpCode;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface OtpCodeRepository extends JpaRepository<OtpCode, Long> {

    Optional<OtpCode> findTopByUserIdAndUsedFalseOrderByIdDesc(Long userId);

    @Modifying
    @Query("update OtpCode o set o.used = true where o.userId = :userId and o.used = false")
    int invalidateAllForUser(@Param("userId") Long userId);
}