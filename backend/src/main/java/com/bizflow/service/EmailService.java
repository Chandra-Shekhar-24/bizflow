package com.bizflow.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailService.class);

    private final JavaMailSender mailSender;

    @Value("${bizflow.mail.from:no-reply@bizflow.local}")
    private String fromAddress;

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    /**
     * Sends an OTP email. If SMTP fails (e.g. dev without MailHog), logs the OTP
     * so the developer can still complete verification locally.
     */
    public void sendOtp(String toEmail, String code, int expiryMinutes) {
        SimpleMailMessage msg = new SimpleMailMessage();
        msg.setFrom(fromAddress);
        msg.setTo(toEmail);
        msg.setSubject("BizFlow - Verify your shop registration");
        msg.setText(
                "Welcome to BizFlow!\n\n" +
                "Your verification code is: " + code + "\n\n" +
                "This code expires in " + expiryMinutes + " minutes and can be used once.\n" +
                "If you did not request this, ignore this email.\n"
        );

        try {
            mailSender.send(msg);
            log.info("OTP email sent to {}", toEmail);
        } catch (MailException ex) {
            log.warn("SMTP send failed for {} ({}). Falling back to console OTP.", toEmail, ex.getMessage());
            log.warn("=== [DEV OTP] {} -> {} (expires in {} min) ===", toEmail, code, expiryMinutes);
        }
    }
}