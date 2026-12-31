package com.bizflow.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class UnitRequest {

    @NotNull(message = "Shop id is required")
    private Long shopId;

    @NotBlank(message = "Unit name is required")
    @Size(max = 120, message = "Unit name too long")
    private String name;

    public Long getShopId() { return shopId; }
    public void setShopId(Long shopId) { this.shopId = shopId; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
}