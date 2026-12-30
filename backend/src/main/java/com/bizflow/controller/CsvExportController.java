package com.bizflow.controller;

import com.bizflow.entity.Product;
import com.bizflow.entity.Sale;
import com.bizflow.repository.ProductRepository;
import com.bizflow.repository.SaleRepository;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api")
public class CsvExportController {

    private final ProductRepository productRepository;
    private final SaleRepository saleRepository;

    public CsvExportController(ProductRepository productRepository, SaleRepository saleRepository) {
        this.productRepository = productRepository;
        this.saleRepository = saleRepository;
    }

    @GetMapping("/products/export")
    public ResponseEntity<byte[]> exportProducts() {
        List<Product> products = productRepository.findAll();
        StringBuilder sb = new StringBuilder();
        sb.append("ID,Name,Category,UnitPrice,StockQuantity,ReorderLevel\n");
        for (Product p : products) {
            sb.append(p.getId()).append(",")
              .append(escape(p.getName())).append(",")
              .append(escape(p.getCategory())).append(",")
              .append(p.getUnitPrice()).append(",")
              .append(p.getStockQuantity()).append(",")
              .append(p.getReorderLevel()).append("\n");
        }
        return csvResponse("products.csv", sb.toString());
    }

    @GetMapping("/sales/export")
    public ResponseEntity<byte[]> exportSales() {
        List<Sale> sales = saleRepository.findAll();
        StringBuilder sb = new StringBuilder();
        sb.append("ID,Date,Product,Quantity,UnitPrice,TotalAmount,Status\n");
        for (Sale s : sales) {
            sb.append(s.getId()).append(",")
              .append(s.getSaleDate()).append(",")
              .append(escape(s.getProduct().getName())).append(",")
              .append(s.getQuantity()).append(",")
              .append(s.getUnitPrice()).append(",")
              .append(s.getTotalAmount()).append(",")
              .append(s.getStatus()).append("\n");
        }
        return csvResponse("sales.csv", sb.toString());
    }

    private ResponseEntity<byte[]> csvResponse(String filename, String content) {
        byte[] bytes = content.getBytes(java.nio.charset.StandardCharsets.UTF_8);
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.parseMediaType("text/csv"));
        headers.setContentDispositionFormData("attachment", filename);
        return ResponseEntity.ok().headers(headers).body(bytes);
    }

    private String escape(String v) {
        if (v == null) return "";
        if (v.contains(",") || v.contains("\"")) {
            return "\"" + v.replace("\"", "\"\"") + "\"";
        }
        return v;
    }
}