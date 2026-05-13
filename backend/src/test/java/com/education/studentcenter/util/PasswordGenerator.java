package com.education.studentcenter.util;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

public class PasswordGenerator {
    public static void main(String[] args) {
        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
        String password = "Admin@123";
        String hashedPassword = encoder.encode(password);
        System.out.println("原始密码: " + password);
        System.out.println("BCrypt 哈希: " + hashedPassword);
        
        // 验证
        boolean matches = encoder.matches(password, hashedPassword);
        System.out.println("验证结果: " + matches);
    }
}
