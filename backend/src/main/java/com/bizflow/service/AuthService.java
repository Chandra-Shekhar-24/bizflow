package com.bizflow.service;

import com.bizflow.dto.AuthRequest;
import com.bizflow.dto.AuthResponse;
import com.bizflow.dto.RegisterRequest;
import com.bizflow.dto.RegisterShopRequest;
import com.bizflow.dto.ResendOtpRequest;
import com.bizflow.dto.ShopRegistrationResponse;
import com.bizflow.dto.VerifyOtpRequest;
import com.bizflow.entity.OtpCode;
import com.bizflow.entity.Shop;
import com.bizflow.entity.User;
import com.bizflow.exception.ResourceNotFoundException;
import com.bizflow.repository.OtpCodeRepository;
import com.bizflow.repository.ShopRepository;
import com.bizflow.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.LocalDateTime;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final ShopRepository shopRepository;
    private final OtpCodeRepository otpCodeRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final EmailService emailService;

    @Value("${bizflow.otp.expiry-minutes:10}")
    private int otpExpiryMinutes;

    @Value("${bizflow.otp.length:6}")
    private int otpLength;

    private final SecureRandom random = new SecureRandom();

    public AuthService(UserRepository userRepository,
                       ShopRepository shopRepository,
                       OtpCodeRepository otpCodeRepository,
                       PasswordEncoder passwordEncoder,
                       JwtService jwtService,
                       EmailService emailService) {
        this.userRepository = userRepository;
        this.shopRepository = shopRepository;
        this.otpCodeRepository = otpCodeRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.emailService = emailService;
    }

    // ---------- existing behaviour (unchanged) ----------

    public AuthResponse register(RegisterRequest req) {
        if (userRepository.existsByUsername(req.getUsername())) {
            throw new IllegalArgumentException("Username already taken");
        }
        if (userRepository.existsByEmail(req.getEmail())) {
            throw new IllegalArgumentException("Email already registered");
        }

        User user = new User();
        user.setUsername(req.getUsername().trim());
        user.setEmail(req.getEmail().trim().toLowerCase());
        user.setPasswordHash(passwordEncoder.encode(req.getPassword()));
        user.setRole("STAFF");
        user.setEnabled(true);
        user = userRepository.save(user);

        String token = jwtService.generateToken(user.getUsername(), user.getRole());
        return new AuthResponse(token, user.getUsername(), user.getRole(), user.getShopId());
    }

    public AuthResponse login(AuthRequest req) {
        User user = userRepository.findByUsername(req.getUsername())
                .orElseThrow(() -> new ResourceNotFoundException("Invalid username or password"));

        if (!user.getEnabled()) {
            throw new IllegalArgumentException("Account is disabled");
        }
        if (!passwordEncoder.matches(req.getPassword(), user.getPasswordHash())) {
            throw new ResourceNotFoundException("Invalid username or password");
        }

        String token = jwtService.generateToken(user.getUsername(), user.getRole());
        return new AuthResponse(token, user.getUsername(), user.getRole(), user.getShopId());
    }

    // ---------- Phase A: shop registration with OTP ----------

    @Transactional
    public ShopRegistrationResponse registerShop(RegisterShopRequest req) {
        String shopName = req.getShopName().trim();
        String username = req.getUsername().trim();
        String email = req.getEmail().trim().toLowerCase();

        if (shopRepository.existsByNameIgnoreCase(shopName)) {
            throw new IllegalArgumentException("Shop name already registered");
        }
        if (userRepository.existsByUsername(username)) {
            throw new IllegalArgumentException("Username already taken");
        }
        if (userRepository.existsByEmail(email)) {
            throw new IllegalArgumentException("Email already registered");
        }

        // Create shop first (inactive until OTP verified)
        Shop shop = new Shop(shopName, req.getShopCategory().trim());
        shop.setActive(false);
        shop = shopRepository.save(shop);

        // Create owner user (disabled until OTP verified)
        User user = new User();
        user.setUsername(username);
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(req.getPassword()));
        user.setRole("ADMIN");
        user.setEnabled(false);
        user.setShopId(shop.getId());
        user = userRepository.save(user);

        // Link shop -> owner
        shop.setOwnerUserId(user.getId());
        shopRepository.save(shop);

        // Generate + persist OTP, email it
        String code = generateOtp();
        OtpCode otp = new OtpCode(user.getId(), code, LocalDateTime.now().plusMinutes(otpExpiryMinutes));
        otpCodeRepository.save(otp);
        emailService.sendOtp(email, code, otpExpiryMinutes);

        return new ShopRegistrationResponse(
                "Shop created. Please verify the OTP sent to your email.",
                email,
                true,
                shop.getId()
        );
    }

    @Transactional
    public AuthResponse verifyOtp(VerifyOtpRequest req) {
        String email = req.getEmail().trim().toLowerCase();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("No registration found for this email"));

        if (Boolean.TRUE.equals(user.getEnabled())) {
            throw new IllegalArgumentException("Account is already verified");
        }

        OtpCode otp = otpCodeRepository.findTopByUserIdAndUsedFalseOrderByIdDesc(user.getId())
                .orElseThrow(() -> new IllegalArgumentException("No OTP found. Please request a new one."));

        if (otp.getExpiresAt().isBefore(LocalDateTime.now())) {
            throw new IllegalArgumentException("OTP expired. Please request a new one.");
        }
        if (!otp.getCode().equals(req.getCode())) {
            throw new IllegalArgumentException("Invalid OTP");
        }

        // Mark OTP single-use and invalidate any others for this user
        otp.setUsed(true);
        otpCodeRepository.save(otp);
        otpCodeRepository.invalidateAllForUser(user.getId());

        // Activate user + shop
        user.setEnabled(true);
        userRepository.save(user);

        if (user.getShopId() != null) {
            shopRepository.findById(user.getShopId()).ifPresent(s -> {
                s.setActive(true);
                shopRepository.save(s);
            });
        }

        String token = jwtService.generateToken(user.getUsername(), user.getRole());
        return new AuthResponse(token, user.getUsername(), user.getRole(), user.getShopId());
    }

    @Transactional
    public ShopRegistrationResponse resendOtp(ResendOtpRequest req) {
        String email = req.getEmail().trim().toLowerCase();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("No registration found for this email"));

        if (Boolean.TRUE.equals(user.getEnabled())) {
            throw new IllegalArgumentException("Account is already verified");
        }

        otpCodeRepository.invalidateAllForUser(user.getId());

        String code = generateOtp();
        OtpCode otp = new OtpCode(user.getId(), code, LocalDateTime.now().plusMinutes(otpExpiryMinutes));
        otpCodeRepository.save(otp);
        emailService.sendOtp(email, code, otpExpiryMinutes);

        return new ShopRegistrationResponse(
                "A new OTP has been sent to your email.",
                email,
                true,
                user.getShopId()
        );
    }

    private String generateOtp() {
        StringBuilder sb = new StringBuilder(otpLength);
        for (int i = 0; i < otpLength; i++) {
            sb.append(random.nextInt(10));
        }
        return sb.toString();
    }
}