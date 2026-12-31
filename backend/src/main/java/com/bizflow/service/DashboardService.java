package com.bizflow.service;

import com.bizflow.entity.Expense;
import com.bizflow.entity.Product;
import com.bizflow.entity.Sale;
import com.bizflow.repository.ExpenseRepository;
import com.bizflow.repository.ProductRepository;
import com.bizflow.repository.SaleRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
public class DashboardService {

    private final ProductRepository productRepository;
    private final SaleRepository saleRepository;
    private final ExpenseRepository expenseRepository;

    public DashboardService(ProductRepository productRepository,
                            SaleRepository saleRepository,
                            ExpenseRepository expenseRepository) {
        this.productRepository = productRepository;
        this.saleRepository = saleRepository;
        this.expenseRepository = expenseRepository;
    }

    public Map<String, Object> summary() {
        List<Sale> sales = saleRepository.findAll();
        List<Product> products = productRepository.findAll();
        List<Expense> expenses = expenseRepository.findAll();

        BigDecimal revenue = sales.stream()
                .map(Sale::getTotalAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal totalExpenses = expenses.stream()
                .map(Expense::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add)
                .setScale(2, RoundingMode.HALF_UP);

        BigDecimal profit = revenue.subtract(totalExpenses).setScale(2, RoundingMode.HALF_UP);

        long lowStock = products.stream()
                .filter(p -> p.getStockQuantity() <= p.getReorderLevel())
                .count();

        Map<String, Object> m = new HashMap<>();
        m.put("totalRevenue", revenue);
        m.put("totalExpenses", totalExpenses);
        m.put("netProfit", profit);
        m.put("totalProducts", products.size());
        m.put("lowStockItems", lowStock);
        m.put("totalSales", sales.size());
        return m;
    }

    public List<Map<String, Object>> monthlyRevenue() {
        List<Sale> sales = saleRepository.findAll();
        DateTimeFormatter fmt = DateTimeFormatter.ofPattern("yyyy-MM");

        Map<String, BigDecimal> byMonth = new TreeMap<>();
        for (int i = 5; i >= 0; i--) {
            String key = LocalDateTime.now().minusMonths(i).format(fmt);
            byMonth.put(key, BigDecimal.ZERO);
        }
        for (Sale s : sales) {
            String key = s.getSaleDate().format(fmt);
            if (byMonth.containsKey(key)) {
                byMonth.put(key, byMonth.get(key).add(s.getTotalAmount()));
            }
        }

        List<Map<String, Object>> result = new ArrayList<>();
        for (Map.Entry<String, BigDecimal> e : byMonth.entrySet()) {
            Map<String, Object> row = new HashMap<>();
            row.put("month", e.getKey());
            row.put("revenue", e.getValue());
            result.add(row);
        }
        return result;
    }

    public List<Map<String, Object>> topProducts() {
        List<Sale> sales = saleRepository.findAll();
        Map<String, BigDecimal> totals = new HashMap<>();
        for (Sale s : sales) {
            String name = s.getProduct().getName();
            totals.put(name, totals.getOrDefault(name, BigDecimal.ZERO).add(s.getTotalAmount()));
        }
        return totals.entrySet().stream()
                .sorted((a, b) -> b.getValue().compareTo(a.getValue()))
                .limit(5)
                .map(e -> {
                    Map<String, Object> row = new HashMap<>();
                    row.put("name", e.getKey());
                    row.put("revenue", e.getValue());
                    return row;
                })
                .toList();
    }

    public List<Map<String, Object>> monthlyExpenses() {
        List<Expense> expenses = expenseRepository.findAll();
        DateTimeFormatter fmt = DateTimeFormatter.ofPattern("yyyy-MM");

        Map<String, BigDecimal> byMonth = new TreeMap<>();
        for (int i = 5; i >= 0; i--) {
            String key = LocalDateTime.now().minusMonths(i).format(fmt);
            byMonth.put(key, BigDecimal.ZERO);
        }
        for (Expense e : expenses) {
            String key = e.getExpenseDate().format(fmt);
            if (byMonth.containsKey(key)) {
                byMonth.put(key, byMonth.get(key).add(e.getAmount()));
            }
        }

        List<Map<String, Object>> result = new ArrayList<>();
        for (Map.Entry<String, BigDecimal> e : byMonth.entrySet()) {
            Map<String, Object> row = new HashMap<>();
            row.put("month", e.getKey());
            row.put("expenses", e.getValue());
            result.add(row);
        }
        return result;
    }
}