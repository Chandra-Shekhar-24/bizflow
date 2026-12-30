package com.bizflow.controller;

import com.bizflow.entity.Sale;
import com.bizflow.service.SaleService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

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
    public ResponseEntity<Sale> create(@RequestBody Map<String, Object> body) {
        Long productId = body.get("productId") == null ? null
                : Long.valueOf(body.get("productId").toString());
        Integer quantity = body.get("quantity") == null ? null
                : Integer.valueOf(body.get("quantity").toString());
        return ResponseEntity.status(201).body(saleService.createSale(productId, quantity));
    }
}