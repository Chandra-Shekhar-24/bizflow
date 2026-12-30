package com.bizflow.config;

import com.bizflow.entity.ActivityLog;
import com.bizflow.entity.Product;
import com.bizflow.entity.Sale;
import com.bizflow.repository.ActivityLogRepository;
import com.bizflow.repository.ProductRepository;
import com.bizflow.repository.SaleRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {

    private final ProductRepository productRepository;
    private final SaleRepository saleRepository;
    private final ActivityLogRepository activityLogRepository;

    public DataSeeder(ProductRepository productRepository,
                      SaleRepository saleRepository,
                      ActivityLogRepository activityLogRepository) {
        this.productRepository = productRepository;
        this.saleRepository = saleRepository;
        this.activityLogRepository = activityLogRepository;
    }

    @Override
    public void run(String... args) {
        if (productRepository.count() > 0) return;

        Product p1 = product("Wireless Mouse", "Electronics", "799.00", 120, 20);
        Product p2 = product("Mechanical Keyboard", "Electronics", "3499.00", 45, 10);
        Product p3 = product("USB-C Hub", "Accessories", "1499.00", 8, 15);
        Product p4 = product("Laptop Stand", "Accessories", "1299.00", 60, 10);
        Product p5 = product("Notebook A5", "Stationery", "199.00", 5, 25);
        Product p6 = product("Blue Ink Pen", "Stationery", "49.00", 300, 50);

        List<Product> products = productRepository.saveAll(List.of(p1, p2, p3, p4, p5, p6));

        sale(products.get(0), 5, LocalDateTime.now().minusMonths(4));
        sale(products.get(1), 3, LocalDateTime.now().minusMonths(3));
        sale(products.get(3), 4, LocalDateTime.now().minusMonths(3));
        sale(products.get(0), 8, LocalDateTime.now().minusMonths(2));
        sale(products.get(1), 2, LocalDateTime.now().minusMonths(2));
        sale(products.get(5), 40, LocalDateTime.now().minusMonths(1));
        sale(products.get(0), 6, LocalDateTime.now().minusMonths(1));
        sale(products.get(3), 5, LocalDateTime.now().minusDays(20));
        sale(products.get(1), 4, LocalDateTime.now().minusDays(10));
        sale(products.get(0), 3, LocalDateTime.now().minusDays(5));

        log("PRODUCT_CREATED", "Seeded 6 sample products");
        log("SALE_CREATED", "Seeded 10 sample sales across 5 months");
    }

    private Product product(String name, String category, String price, int stock, int reorder) {
        Product p = new Product();
        p.setName(name);
        p.setCategory(category);
        p.setUnitPrice(new BigDecimal(price));
        p.setStockQuantity(stock);
        p.setReorderLevel(reorder);
        return p;
    }

    private void sale(Product product, int qty, LocalDateTime date) {
        Sale s = new Sale();
        s.setProduct(product);
        s.setQuantity(qty);
        s.setUnitPrice(product.getUnitPrice());
        s.setTotalAmount(product.getUnitPrice().multiply(BigDecimal.valueOf(qty)));
        s.setSaleDate(date);
        s.setStatus("COMPLETED");
        saleRepository.save(s);
    }

    private void log(String action, String description) {
        ActivityLog a = new ActivityLog();
        a.setAction(action);
        a.setDescription(description);
        activityLogRepository.save(a);
    }
}