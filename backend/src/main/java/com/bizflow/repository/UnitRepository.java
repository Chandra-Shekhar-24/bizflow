package com.bizflow.repository;

import com.bizflow.entity.Unit;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UnitRepository extends JpaRepository<Unit, Long> {

    List<Unit> findByShopIdOrderByIdAsc(Long shopId);

    long countByShopId(Long shopId);

    boolean existsByShopIdAndNameIgnoreCase(Long shopId, String name);

    Optional<Unit> findByIdAndShopId(Long id, Long shopId);
}