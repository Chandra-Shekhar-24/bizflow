package com.bizflow.service;

import com.bizflow.dto.UnitRequest;
import com.bizflow.entity.Unit;
import com.bizflow.exception.ResourceNotFoundException;
import com.bizflow.repository.ShopRepository;
import com.bizflow.repository.UnitRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class UnitService {

    public static final int MAX_UNITS_PER_SHOP = 4;

    private final UnitRepository unitRepository;
    private final ShopRepository shopRepository;

    public UnitService(UnitRepository unitRepository, ShopRepository shopRepository) {
        this.unitRepository = unitRepository;
        this.shopRepository = shopRepository;
    }

    public List<Unit> listByShop(Long shopId) {
        if (!shopRepository.existsById(shopId)) {
            throw new ResourceNotFoundException("Shop not found: " + shopId);
        }
        return unitRepository.findByShopIdOrderByIdAsc(shopId);
    }

    public Unit getById(Long id) {
        return unitRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Unit not found: " + id));
    }

    @Transactional
    public Unit create(UnitRequest req) {
        Long shopId = req.getShopId();
        String name = req.getName().trim();

        if (!shopRepository.existsById(shopId)) {
            throw new ResourceNotFoundException("Shop not found: " + shopId);
        }
        if (unitRepository.countByShopId(shopId) >= MAX_UNITS_PER_SHOP) {
            throw new IllegalArgumentException(
                    "A shop can have at most " + MAX_UNITS_PER_SHOP + " units");
        }
        if (unitRepository.existsByShopIdAndNameIgnoreCase(shopId, name)) {
            throw new IllegalArgumentException("Unit name already exists in this shop");
        }

        Unit unit = new Unit(shopId, name);
        return unitRepository.save(unit);
    }

    @Transactional
    public Unit update(Long id, UnitRequest req) {
        Unit unit = getById(id);
        String name = req.getName().trim();

        if (!unit.getName().equalsIgnoreCase(name)
                && unitRepository.existsByShopIdAndNameIgnoreCase(unit.getShopId(), name)) {
            throw new IllegalArgumentException("Unit name already exists in this shop");
        }

        unit.setName(name);
        return unitRepository.save(unit);
    }

    @Transactional
    public void delete(Long id) {
        Unit unit = getById(id);
        unitRepository.delete(unit);
    }
}