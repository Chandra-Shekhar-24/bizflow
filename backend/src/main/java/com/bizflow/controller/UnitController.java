package com.bizflow.controller;

import com.bizflow.dto.UnitRequest;
import com.bizflow.entity.Unit;
import com.bizflow.service.UnitService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class UnitController {

    private final UnitService unitService;

    public UnitController(UnitService unitService) {
        this.unitService = unitService;
    }

    @GetMapping("/shops/{shopId}/units")
    public List<Unit> listByShop(@PathVariable Long shopId) {
        return unitService.listByShop(shopId);
    }

    @PostMapping("/shops/{shopId}/units")
    public Unit create(@PathVariable Long shopId, @Valid @RequestBody UnitRequest req) {
        req.setShopId(shopId);
        return unitService.create(req);
    }

    @GetMapping("/units/{id}")
    public Unit get(@PathVariable Long id) {
        return unitService.getById(id);
    }

    @PutMapping("/units/{id}")
    public Unit update(@PathVariable Long id, @Valid @RequestBody UnitRequest req) {
        return unitService.update(id, req);
    }

    @DeleteMapping("/units/{id}")
    public void delete(@PathVariable Long id) {
        unitService.delete(id);
    }
}