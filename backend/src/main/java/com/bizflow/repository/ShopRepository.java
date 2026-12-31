package com.bizflow.repository;

import com.bizflow.entity.Shop;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ShopRepository extends JpaRepository<Shop, Long> {

    boolean existsByNameIgnoreCase(String name);
}