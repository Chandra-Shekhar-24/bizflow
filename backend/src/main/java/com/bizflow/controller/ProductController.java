package com.bizflow.controller;

import com.bizflow.dto.ProductRequest;
import com.bizflow.entity.Product;
import com.bizflow.service.ProductService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/products")
public class ProductController {

    private final ProductService productService;

    public ProductController(ProductService productService) {
        this.productService = productService;
    }

    @GetMapping
    public List<Product> getAll() {
        return productService.findAll();
    }

    @GetMapping("/{id}")
    public Product getById(@PathVariable Long id) {
        return productService.findById(id);
    }

    @PostMapping
    public ResponseEntity<Product> create(@Valid @RequestBody ProductRequest req) {
        Product p = new Product();
        p.setName(req.getName());
        p.setCategory(req.getCategory());
        p.setUnitPrice(req.getUnitPrice());
        p.setStockQuantity(req.getStockQuantity());
        p.setReorderLevel(req.getReorderLevel());
        return ResponseEntity.status(201).body(productService.create(p));
    }

    @PutMapping("/{id}")
    public Product update(@PathVariable Long id, @Valid @RequestBody ProductRequest req) {
        Product p = new Product();
        p.setName(req.getName());
        p.setCategory(req.getCategory());
        p.setUnitPrice(req.getUnitPrice());
        p.setStockQuantity(req.getStockQuantity());
        p.setReorderLevel(req.getReorderLevel());
        return productService.update(id, p);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        productService.delete(id);
        return ResponseEntity.noContent().build();
    }
}