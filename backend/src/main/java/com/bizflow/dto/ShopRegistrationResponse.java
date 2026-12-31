package com.bizflow.dto;

public class ShopRegistrationResponse {

    private String message;
    private String email;
    private boolean otpSent;
    private Long shopId;

    public ShopRegistrationResponse() {}

    public ShopRegistrationResponse(String message, String email, boolean otpSent, Long shopId) {
        this.message = message;
        this.email = email;
        this.otpSent = otpSent;
        this.shopId = shopId;
    }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public boolean isOtpSent() { return otpSent; }
    public void setOtpSent(boolean otpSent) { this.otpSent = otpSent; }

    public Long getShopId() { return shopId; }
    public void setShopId(Long shopId) { this.shopId = shopId; }
}