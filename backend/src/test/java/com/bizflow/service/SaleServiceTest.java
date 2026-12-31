package com.bizflow.service;

import com.bizflow.entity.Product;
import com.bizflow.repository.ProductRepository;
import com.bizflow.repository.SaleRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@Transactional
class SaleServiceTest {

    @Autowired
    private SaleService saleService;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private SaleRepository saleRepository;

    @Test
    void saleWithInsufficientStockIsRejected() {
        Product p = new Product();
        p.setName("Test Product Low Stock");
        p.setCategory("Test");
        p.setUnitPrice(new BigDecimal("100.00"));
        p.setStockQuantity(5);
        p.setReorderLevel(2);
        p = productRepository.save(p);

        long salesBefore = saleRepository.count();

        Long productId = p.getId();
        assertThrows(IllegalArgumentException.class,
                () -> saleService.createSale(productId, 10));

        assertEquals(salesBefore, saleRepository.count());
        Product after = productRepository.findById(productId).orElseThrow();
        assertEquals(5, after.getStockQuantity(), "Stock must not change on failed sale");
    }

    @Test
    void successfulSaleReducesStock() {
        Product p = new Product();
        p.setName("Test Product Sale OK");
        p.setCategory("Test");
        p.setUnitPrice(new BigDecimal("250.00"));
        p.setStockQuantity(20);
        p.setReorderLevel(5);
        p = productRepository.save(p);

        var sale = saleService.createSale(p.getId(), 3);

        assertEquals(new BigDecimal("750.00"), sale.getTotalAmount());
        Product after = productRepository.findById(p.getId()).orElseThrow();
        assertEquals(17, after.getStockQuantity());
    }

    @Test
    void zeroQuantityIsRejected() {
        Product p = new Product();
        p.setName("Test Product Zero Qty");
        p.setCategory("Test");
        p.setUnitPrice(new BigDecimal("10.00"));
        p.setStockQuantity(10);
        p.setReorderLevel(2);
        p = productRepository.save(p);

        Long productId = p.getId();
        assertThrows(IllegalArgumentException.class,
                () -> saleService.createSale(productId, 0));
    }

    @Test
    void negativeQuantityIsRejected() {
        Product p = new Product();
        p.setName("Test Product Neg Qty");
        p.setCategory("Test");
        p.setUnitPrice(new BigDecimal("10.00"));
        p.setStockQuantity(10);
        p.setReorderLevel(2);
        p = productRepository.save(p);

        Long productId = p.getId();
        assertThrows(IllegalArgumentException.class,
                () -> saleService.createSale(productId, -5));
    }
}