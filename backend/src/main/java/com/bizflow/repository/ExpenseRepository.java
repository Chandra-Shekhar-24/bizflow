package com.bizflow.repository;

import com.bizflow.entity.Expense;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;

public interface ExpenseRepository extends JpaRepository<Expense, Long> {

    List<Expense> findAllByOrderByExpenseDateDesc();

    List<Expense> findByExpenseDateBetween(LocalDateTime start, LocalDateTime end);

    List<Expense> findByCategoryIgnoreCase(String category);
}