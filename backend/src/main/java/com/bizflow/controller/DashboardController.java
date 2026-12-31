package com.bizflow.controller;

import com.bizflow.service.DashboardService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final DashboardService dashboardService;

    public DashboardController(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping("/summary")
    public Map<String, Object> summary() {
        return dashboardService.summary();
    }

    @GetMapping("/monthly-revenue")
    public List<Map<String, Object>> monthlyRevenue() {
        return dashboardService.monthlyRevenue();
    }

    @GetMapping("/monthly-expenses")
    public List<Map<String, Object>> monthlyExpenses() {
        return dashboardService.monthlyExpenses();
    }

    @GetMapping("/top-products")
    public List<Map<String, Object>> topProducts() {
        return dashboardService.topProducts();
    }
}