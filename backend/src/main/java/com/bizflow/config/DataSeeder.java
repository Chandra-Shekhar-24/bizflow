package com.bizflow.config;

import com.bizflow.entity.ActivityLog;
import com.bizflow.entity.Expense;
import com.bizflow.entity.Product;
import com.bizflow.entity.Sale;
import com.bizflow.entity.User;
import com.bizflow.repository.ActivityLogRepository;
import com.bizflow.repository.ExpenseRepository;
import com.bizflow.repository.ProductRepository;
import com.bizflow.repository.SaleRepository;
import com.bizflow.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {

    private final ProductRepository productRepository;
    private final SaleRepository saleRepository;
    private final ActivityLogRepository activityLogRepository;
    private final UserRepository userRepository;
    private final ExpenseRepository expenseRepository;
    private final PasswordEncoder passwordEncoder;

    public DataSeeder(ProductRepository productRepository,
                      SaleRepository saleRepository,
                      ActivityLogRepository activityLogRepository,
                      UserRepository userRepository,
                      ExpenseRepository expenseRepository,
                      PasswordEncoder passwordEncoder) {
        this.productRepository = productRepository;
        this.saleRepository = saleRepository;
        this.activityLogRepository = activityLogRepository;
        this.userRepository = userRepository;
        this.expenseRepository = expenseRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        seedAdminUser();
        seedProductsAndSales();
        seedExpenses();
    }

    private void seedAdminUser() {
        if (userRepository.existsByUsername("admin")) return;
        User admin = new User();
        admin.setUsername("admin");
        admin.setEmail("admin@bizflow.local");
        admin.setPasswordHash(passwordEncoder.encode("admin123"));
        admin.setRole("ADMIN");
        admin.setEnabled(true);
        userRepository.save(admin);

        User staff = new User();
        staff.setUsername("staff");
        staff.setEmail("staff@bizflow.local");
        staff.setPasswordHash(passwordEncoder.encode("staff123"));
        staff.setRole("STAFF");
        staff.setEnabled(true);
        userRepository.save(staff);
    }

    private void seedProductsAndSales() {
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

    private void seedExpenses() {
        if (expenseRepository.count() > 0) return;

        expense("Rent", "Monthly shop rent", "8000", LocalDateTime.now().minusMonths(4));
        expense("Utilities", "Electricity and internet", "2200", LocalDateTime.now().minusMonths(3));
        expense("Rent", "Monthly shop rent", "8000", LocalDateTime.now().minusMonths(3));
        expense("Rent", "Monthly shop rent", "8000", LocalDateTime.now().minusMonths(2));
        expense("Packaging", "Shipping supplies", "1500", LocalDateTime.now().minusMonths(2));
        expense("Rent", "Monthly shop rent", "8000", LocalDateTime.now().minusMonths(1));
        expense("Utilities", "Electricity and internet", "2400", LocalDateTime.now().minusMonths(1));
        expense("Rent", "Monthly shop rent", "8000", LocalDateTime.now().minusDays(5));

        log("EXPENSE_CREATED", "Seeded 8 sample expense entries");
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

    private void expense(String category, String description, String amount, LocalDateTime date) {
        Expense e = new Expense();
        e.setCategory(category);
        e.setDescription(description);
        e.setAmount(new BigDecimal(amount));
        e.setExpenseDate(date);
        expenseRepository.save(e);
    }

    private void log(String action, String description) {
        ActivityLog a = new ActivityLog();
        a.setAction(action);
        a.setDescription(description);
        activityLogRepository.save(a);
    }
}