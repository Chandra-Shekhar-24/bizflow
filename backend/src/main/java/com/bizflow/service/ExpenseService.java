package com.bizflow.service;

import com.bizflow.dto.ExpenseRequest;
import com.bizflow.entity.ActivityLog;
import com.bizflow.entity.Expense;
import com.bizflow.exception.ResourceNotFoundException;
import com.bizflow.repository.ActivityLogRepository;
import com.bizflow.repository.ExpenseRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ExpenseService {

    private final ExpenseRepository expenseRepository;
    private final ActivityLogRepository activityLogRepository;

    public ExpenseService(ExpenseRepository expenseRepository,
                          ActivityLogRepository activityLogRepository) {
        this.expenseRepository = expenseRepository;
        this.activityLogRepository = activityLogRepository;
    }

    public List<Expense> findAll() {
        return expenseRepository.findAllByOrderByExpenseDateDesc();
    }

    public Expense findById(Long id) {
        return expenseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Expense not found: " + id));
    }

    @Transactional
    public Expense create(ExpenseRequest req) {
        Expense e = new Expense();
        e.setCategory(req.getCategory().trim());
        e.setDescription(req.getDescription() == null ? null : req.getDescription().trim());
        e.setAmount(req.getAmount());
        Expense saved = expenseRepository.save(e);
        log("EXPENSE_CREATED", "Added expense: " + saved.getCategory() + " Rs." + saved.getAmount());
        return saved;
    }

    @Transactional
    public Expense update(Long id, ExpenseRequest req) {
        Expense existing = findById(id);
        existing.setCategory(req.getCategory().trim());
        existing.setDescription(req.getDescription() == null ? null : req.getDescription().trim());
        existing.setAmount(req.getAmount());
        Expense saved = expenseRepository.save(existing);
        log("EXPENSE_UPDATED", "Updated expense: " + saved.getCategory() + " Rs." + saved.getAmount());
        return saved;
    }

    @Transactional
    public void delete(Long id) {
        Expense existing = findById(id);
        expenseRepository.delete(existing);
        log("EXPENSE_DELETED", "Deleted expense: " + existing.getCategory());
    }

    private void log(String action, String description) {
        ActivityLog a = new ActivityLog();
        a.setAction(action);
        a.setDescription(description);
        activityLogRepository.save(a);
    }
}