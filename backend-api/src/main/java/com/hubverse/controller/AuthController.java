package com.hubverse.controller;

import com.hubverse.config.JwtUtils;
import com.hubverse.entity.User;
import com.hubverse.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtUtils jwtUtils;

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody Map<String, String> request) {
        String name = request.get("name");
        String mobile = request.get("mobile");
        String email = request.get("email");
        String password = request.get("password");

        if (userRepository.existsByMobile(mobile)) {
            return ResponseEntity.badRequest().body(Map.of("message", "Mobile number already registered"));
        }

        User user = User.builder()
                .name(name)
                .mobile(mobile)
                .email(email)
                .passwordHash(passwordEncoder.encode(password))
                .role("CUSTOMER")
                .build();

        userRepository.save(user);

        return ResponseEntity.ok(Map.of("success", true, "message", "User registered successfully"));
    }

    @PostMapping("/login-mobile")
    public ResponseEntity<?> loginMobile(@RequestBody Map<String, String> request) {
        String mobile = request.get("mobile");
        if (mobile == null || mobile.length() < 10) {
            return ResponseEntity.badRequest().body(Map.of("message", "Invalid mobile number"));
        }
        // Mock OTP sending (simulating Razorpay SMS pipeline)
        return ResponseEntity.ok(Map.of("success", true, "message", "OTP sent successfully to +91 " + mobile));
    }

    @PostMapping("/verify-otp")
    public ResponseEntity<?> verifyOtp(@RequestBody Map<String, String> request) {
        String mobile = request.get("mobile");
        String otp = request.get("otp");

        // Simple mock OTP check (123456)
        if (!"123456".equals(otp)) {
            return ResponseEntity.badRequest().body(Map.of("message", "Invalid OTP code"));
        }

        Optional<User> userOpt = userRepository.findByMobile(mobile);
        User user;
        if (userOpt.isPresent()) {
            user = userOpt.get();
        } else {
            // Auto register on first OTP check
            user = User.builder()
                    .name("User " + mobile.substring(6))
                    .mobile(mobile)
                    .passwordHash(passwordEncoder.encode("default_pass"))
                    .role("CUSTOMER")
                    .build();
            userRepository.save(user);
        }

        String token = jwtUtils.generateToken(user.getMobile(), user.getRole());

        Map<String, Object> response = new HashMap<>();
        response.put("accessToken", token);
        response.put("user", Map.of(
            "id", user.getId(),
            "name", user.getName(),
            "mobile", user.getMobile(),
            "role", user.getRole()
        ));

        return ResponseEntity.ok(response);
    }
}
