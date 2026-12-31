package com.bizflow.service;

import com.bizflow.entity.ActivityLog;
import com.bizflow.entity.Product;
import com.bizflow.exception.ResourceNotFoundException;
import com.bizflow.repository.ActivityLogRepository;
import com.bizflow.repository.ProductRepository;
import com.bizflow.repository.SaleRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
public class ProductService {

    private final ProductRepository productRepository;
    private final SaleRepository saleRepository;
    private final ActivityLogRepository activityLogRepository;

    public ProductService(ProductRepository productRepository,
                          SaleRepository saleRepository,
                          ActivityLogRepository activityLogRepository) {
        this.productRepository = productRepository;
        this.saleRepository = saleRepository;
        this.activityLogRepository = activityLogRepository;
    }

    public List<Product> findAll() {
        return productRepository.findAll();
    }

    public Product findById(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found: " + id));
    }

    @Transactional
    public Product create(Product input) {
        validate(input);
        input.setId(null);
        Product saved = productRepository.save(input);
        log("PRODUCT_CREATED", "Created product: " + saved.getName());
        return saved;
    }

    @Transactional
    public Product update(Long id, Product input) {
        Product existing = findById(id);
        validate(input);
        existing.setName(input.getName());
        existing.setCategory(input.getCategory());
        existing.setUnitPrice(input.getUnitPrice());
        existing.setStockQuantity(input.getStockQuantity());
        existing.setReorderLevel(input.getReorderLevel());
        Product saved = productRepository.save(existing);
        log("PRODUCT_UPDATED", "Updated product: " + saved.getName());
        return saved;
    }

    @Transactional
    public void delete(Long id) {
        Product existing = findById(id);
        if (saleRepository.existsByProductId(id)) {
            throw new IllegalArgumentException(
                "Cannot delete product with existing sales. " +
                "This product is referenced by one or more orders.");
        }
        productRepository.delete(existing);
        log("PRODUCT_DELETED", "Deleted product: " + existing.getName());
    }

    private void validate(Product p) {
        if (p.getName() == null || p.getName().trim().isEmpty()) {
            throw new IllegalArgumentException("Product name is required");
        }
        if (p.getUnitPrice() == null || p.getUnitPrice().compareTo(BigDecimal.ZERO) < 0) {
            throw new IllegalArgumentException("Unit price cannot be negative");
        }
        if (p.getStockQuantity() == null || p.getStockQuantity() < 0) {
            throw new IllegalArgumentException("Stock cannot be negative");
        }
        if (p.getReorderLevel() == null || p.getReorderLevel() < 0) {
            throw new IllegalArgumentException("Reorder level cannot be negative");
        }
    }

    private void log(String action, String description) {
        ActivityLog a = new ActivityLog();
        a.setAction(action);
        a.setDescription(description);
        activityLogRepository.save(a);
    }
}