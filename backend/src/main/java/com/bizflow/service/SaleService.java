package com.bizflow.service;

import com.bizflow.entity.ActivityLog;
import com.bizflow.entity.Product;
import com.bizflow.entity.Sale;
import com.bizflow.exception.ResourceNotFoundException;
import com.bizflow.repository.ActivityLogRepository;
import com.bizflow.repository.ProductRepository;
import com.bizflow.repository.SaleRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
public class SaleService {

    private final SaleRepository saleRepository;
    private final ProductRepository productRepository;
    private final ActivityLogRepository activityLogRepository;

    public SaleService(SaleRepository saleRepository,
                       ProductRepository productRepository,
                       ActivityLogRepository activityLogRepository) {
        this.saleRepository = saleRepository;
        this.productRepository = productRepository;
        this.activityLogRepository = activityLogRepository;
    }

    public List<Sale> findAll() {
        return saleRepository.findAll();
    }

    public Sale findById(Long id) {
        return saleRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Sale not found: " + id));
    }

    @Transactional
    public Sale createSale(Long productId, Integer quantity) {
        if (productId == null) {
            throw new IllegalArgumentException("Product is required");
        }
        if (quantity == null || quantity <= 0) {
            throw new IllegalArgumentException("Quantity must be greater than zero");
        }

        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found: " + productId));

        if (product.getStockQuantity() < quantity) {
            throw new IllegalArgumentException(
                    "Insufficient stock. Available: " + product.getStockQuantity() +
                    ", requested: " + quantity);
        }

        product.setStockQuantity(product.getStockQuantity() - quantity);
        productRepository.save(product);

        Sale sale = new Sale();
        sale.setProduct(product);
        sale.setQuantity(quantity);
        sale.setUnitPrice(product.getUnitPrice());
        sale.setTotalAmount(product.getUnitPrice().multiply(BigDecimal.valueOf(quantity)));
        sale.setStatus("COMPLETED");
        Sale saved = saleRepository.save(sale);

        log("SALE_CREATED", "Sold " + quantity + " x " + product.getName() +
                " for Rs." + saved.getTotalAmount());
        log("INVENTORY_UPDATED", product.getName() + " stock now " + product.getStockQuantity());

        return saved;
    }

    private void log(String action, String description) {
        ActivityLog a = new ActivityLog();
        a.setAction(action);
        a.setDescription(description);
        activityLogRepository.save(a);
    }
}