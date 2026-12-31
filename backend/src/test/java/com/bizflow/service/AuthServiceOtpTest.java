package com.bizflow.service;

import com.bizflow.dto.RegisterShopRequest;
import com.bizflow.dto.VerifyOtpRequest;
import com.bizflow.dto.ResendOtpRequest;
import com.bizflow.dto.AuthResponse;
import com.bizflow.dto.ShopRegistrationResponse;
import com.bizflow.entity.OtpCode;
import com.bizflow.entity.Shop;
import com.bizflow.entity.User;
import com.bizflow.repository.OtpCodeRepository;
import com.bizflow.repository.ShopRepository;
import com.bizflow.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

@SpringBootTest
@Transactional
class AuthServiceOtpTest {

    @Autowired
    private AuthService authService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ShopRepository shopRepository;

    @Autowired
    private OtpCodeRepository otpCodeRepository;

    @MockBean
    private EmailService emailService;

    private RegisterShopRequest shopReq(String shopName, String username, String email) {
        RegisterShopRequest r = new RegisterShopRequest();
        r.setShopName(shopName);
        r.setShopCategory("kirana");
        r.setUsername(username);
        r.setEmail(email);
        r.setPassword("secret123");
        return r;
    }

    @Test
    void registerShopCreatesInactiveShopAndUserAndSendsOtp() {
        ShopRegistrationResponse res = authService.registerShop(
                shopReq("Test Shop A", "usera", "usera@example.com"));

        assertNotNull(res);
        assertTrue(res.isOtpSent());
        assertEquals("usera@example.com", res.getEmail());
        assertNotNull(res.getShopId());

        User user = userRepository.findByEmail("usera@example.com").orElseThrow();
        assertEquals("ADMIN", user.getRole());
        assertEquals(false, user.getEnabled());
        assertEquals(res.getShopId(), user.getShopId());

        Shop shop = shopRepository.findById(res.getShopId()).orElseThrow();
        assertEquals("Test Shop A", shop.getName());
        assertEquals(false, shop.isActive());
        assertEquals(user.getId(), shop.getOwnerUserId());

        verify(emailService, times(1)).sendOtp(eq("usera@example.com"), anyString(), anyInt());
    }

    @Test
    void verifyOtpActivatesUserAndShopAndReturnsJwt() {
        ShopRegistrationResponse reg = authService.registerShop(
                shopReq("Test Shop B", "userb", "userb@example.com"));

        ArgumentCaptor<String> codeCap = ArgumentCaptor.forClass(String.class);
        verify(emailService).sendOtp(eq("userb@example.com"), codeCap.capture(), anyInt());
        String otp = codeCap.getValue();
        assertEquals(6, otp.length());

        VerifyOtpRequest v = new VerifyOtpRequest();
        v.setEmail("userb@example.com");
        v.setCode(otp);

        AuthResponse auth = authService.verifyOtp(v);
        assertNotNull(auth.getToken());
        assertEquals("userb", auth.getUsername());
        assertEquals("ADMIN", auth.getRole());

        User user = userRepository.findByEmail("userb@example.com").orElseThrow();
        assertEquals(true, user.getEnabled());

        Shop shop = shopRepository.findById(reg.getShopId()).orElseThrow();
        assertEquals(true, shop.isActive());
    }

    @Test
    void wrongOtpIsRejected() {
        authService.registerShop(shopReq("Test Shop C", "userc", "userc@example.com"));

        VerifyOtpRequest v = new VerifyOtpRequest();
        v.setEmail("userc@example.com");
        v.setCode("000000");

        assertThrows(IllegalArgumentException.class, () -> authService.verifyOtp(v));
    }

    @Test
    void otpIsSingleUse() {
        authService.registerShop(shopReq("Test Shop D", "userd", "userd@example.com"));

        ArgumentCaptor<String> codeCap = ArgumentCaptor.forClass(String.class);
        verify(emailService).sendOtp(eq("userd@example.com"), codeCap.capture(), anyInt());
        String otp = codeCap.getValue();

        VerifyOtpRequest v = new VerifyOtpRequest();
        v.setEmail("userd@example.com");
        v.setCode(otp);
        authService.verifyOtp(v);

        // Second attempt with the same OTP â€” user is already enabled -> rejected
        assertThrows(IllegalArgumentException.class, () -> authService.verifyOtp(v));
    }

    @Test
    void expiredOtpIsRejected() {
        ShopRegistrationResponse reg = authService.registerShop(
                shopReq("Test Shop E", "usere", "usere@example.com"));

        User user = userRepository.findByEmail("usere@example.com").orElseThrow();

        // Force the latest OTP to have an expiry in the past
        List<OtpCode> all = otpCodeRepository.findAll();
        OtpCode latest = all.stream()
                .filter(o -> o.getUserId().equals(user.getId()) && !o.isUsed())
                .reduce((a, b) -> b)
                .orElseThrow();
        latest.setExpiresAt(LocalDateTime.now().minusMinutes(1));
        otpCodeRepository.save(latest);

        ArgumentCaptor<String> codeCap = ArgumentCaptor.forClass(String.class);
        verify(emailService).sendOtp(eq("usere@example.com"), codeCap.capture(), anyInt());
        String otp = codeCap.getValue();

        VerifyOtpRequest v = new VerifyOtpRequest();
        v.setEmail("usere@example.com");
        v.setCode(otp);

        assertThrows(IllegalArgumentException.class, () -> authService.verifyOtp(v));
    }

    @Test
    void resendOtpInvalidatesOldAndGeneratesNew() {
        authService.registerShop(shopReq("Test Shop F", "userf", "userf@example.com"));

        ArgumentCaptor<String> firstCap = ArgumentCaptor.forClass(String.class);
        verify(emailService, times(1)).sendOtp(eq("userf@example.com"), firstCap.capture(), anyInt());
        String firstOtp = firstCap.getValue();

        ResendOtpRequest rs = new ResendOtpRequest();
        rs.setEmail("userf@example.com");
        authService.resendOtp(rs);

        ArgumentCaptor<String> secondCap = ArgumentCaptor.forClass(String.class);
        verify(emailService, times(2)).sendOtp(eq("userf@example.com"), secondCap.capture(), anyInt());
        String secondOtp = secondCap.getValue();

        // Old code must no longer work
        VerifyOtpRequest withOld = new VerifyOtpRequest();
        withOld.setEmail("userf@example.com");
        withOld.setCode(firstOtp);
        assertThrows(IllegalArgumentException.class, () -> authService.verifyOtp(withOld));

        // New code works
        VerifyOtpRequest withNew = new VerifyOtpRequest();
        withNew.setEmail("userf@example.com");
        withNew.setCode(secondOtp);
        assertDoesNotThrow(() -> authService.verifyOtp(withNew));
    }
}