package com.bizflow.controller;

import com.bizflow.dto.AuthRequest;
import com.bizflow.dto.AuthResponse;
import com.bizflow.dto.RegisterRequest;
import com.bizflow.dto.RegisterShopRequest;
import com.bizflow.dto.ResendOtpRequest;
import com.bizflow.dto.ShopRegistrationResponse;
import com.bizflow.dto.VerifyOtpRequest;
import com.bizflow.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    // ---------- existing (unchanged) ----------

    @PostMapping("/register")
    public AuthResponse register(@Valid @RequestBody RegisterRequest req) {
        return authService.register(req);
    }

    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody AuthRequest req) {
        return authService.login(req);
    }

    // ---------- Phase A: shop registration with OTP ----------

    @PostMapping("/register-shop")
    public ShopRegistrationResponse registerShop(@Valid @RequestBody RegisterShopRequest req) {
        return authService.registerShop(req);
    }

    @PostMapping("/verify-otp")
    public AuthResponse verifyOtp(@Valid @RequestBody VerifyOtpRequest req) {
        return authService.verifyOtp(req);
    }

    @PostMapping("/resend-otp")
    public ShopRegistrationResponse resendOtp(@Valid @RequestBody ResendOtpRequest req) {
        return authService.resendOtp(req);
    }
}