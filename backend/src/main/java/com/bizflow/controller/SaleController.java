package com.bizflow.controller;

import com.bizflow.dto.SaleRequest;
import com.bizflow.entity.Sale;
import com.bizflow.service.SaleService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/sales")
public class SaleController {

    private final SaleService saleService;

    public SaleController(SaleService saleService) {
        this.saleService = saleService;
    }

    @GetMapping
    public List<Sale> getAll() {
        return saleService.findAll();
    }

    @GetMapping("/{id}")
    public Sale getById(@PathVariable Long id) {
        return saleService.findById(id);
    }

    @PostMapping
    public ResponseEntity<Sale> create(@Valid @RequestBody SaleRequest req) {
        return ResponseEntity.status(201)
                .body(saleService.createSale(req.getProductId(), req.getQuantity()));
    }
}