package com.bizflow.service;

import com.bizflow.entity.Product;
import com.bizflow.entity.Sale;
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
class ProductServiceTest {

    @Autowired
    private ProductService productService;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private SaleRepository saleRepository;

    @Test
    void negativePriceIsRejected() {
        Product p = new Product();
        p.setName("Bad Price Product");
        p.setCategory("Test");
        p.setUnitPrice(new BigDecimal("-10.00"));
        p.setStockQuantity(5);
        p.setReorderLevel(2);

        assertThrows(IllegalArgumentException.class, () -> productService.create(p));
    }

    @Test
    void negativeStockIsRejected() {
        Product p = new Product();
        p.setName("Bad Stock Product");
        p.setCategory("Test");
        p.setUnitPrice(new BigDecimal("100.00"));
        p.setStockQuantity(-1);
        p.setReorderLevel(2);

        assertThrows(IllegalArgumentException.class, () -> productService.create(p));
    }

    @Test
    void emptyNameIsRejected() {
        Product p = new Product();
        p.setName("   ");
        p.setCategory("Test");
        p.setUnitPrice(new BigDecimal("100.00"));
        p.setStockQuantity(5);
        p.setReorderLevel(2);

        assertThrows(IllegalArgumentException.class, () -> productService.create(p));
    }

    @Test
    void deleteBlockedWhenSalesExist() {
        Product p = new Product();
        p.setName("Product With Sale");
        p.setCategory("Test");
        p.setUnitPrice(new BigDecimal("50.00"));
        p.setStockQuantity(10);
        p.setReorderLevel(2);
        p = productRepository.save(p);

        Sale s = new Sale();
        s.setProduct(p);
        s.setQuantity(1);
        s.setUnitPrice(p.getUnitPrice());
        s.setTotalAmount(p.getUnitPrice());
        s.setStatus("COMPLETED");
        saleRepository.save(s);

        Long productId = p.getId();
        assertThrows(IllegalArgumentException.class,
                () -> productService.delete(productId));

        assertTrue(productRepository.findById(productId).isPresent());
    }

    @Test
    void deleteWorksWhenNoSales() {
        Product p = new Product();
        p.setName("Product Without Sale");
        p.setCategory("Test");
        p.setUnitPrice(new BigDecimal("50.00"));
        p.setStockQuantity(10);
        p.setReorderLevel(2);
        p = productRepository.save(p);

        Long productId = p.getId();
        productService.delete(productId);

        assertTrue(productRepository.findById(productId).isEmpty());
    }
}