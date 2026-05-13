package com.education.studentcenter.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.education.studentcenter.common.Result;
import com.education.studentcenter.dto.LoginRequest;
import com.education.studentcenter.dto.RegisterRequest;
import com.education.studentcenter.entity.StudentUser;
import com.education.studentcenter.service.StudentUserService;
import com.education.studentcenter.util.CaptchaUtil;
import com.education.studentcenter.util.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;
import java.util.Random;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.TimeUnit;

@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
public class AuthController {
    private final StudentUserService studentUserService;
    private final CaptchaUtil captchaUtil;
    private final JwtUtil jwtUtil;
    
    // 使用内存存储短信验证码
    private static final Map<String, SmsCodeStore> SMS_CODE_STORE = new ConcurrentHashMap<>();
    
    @lombok.Data
    private static class SmsCodeStore {
        private final String code;
        private final long expireTime;
        
        public SmsCodeStore(String code, long expireTime) {
            this.code = code;
            this.expireTime = expireTime;
        }
    }

    @PostMapping("/login")
    public Result<Map<String, Object>> login(@RequestBody LoginRequest request) {
        System.out.println("===== 登录请求 =====");
        System.out.println("用户名: " + request.getUsername());
        System.out.println("密码: " + request.getPassword());
        System.out.println("验证码: " + request.getCaptcha());
        System.out.println("验证码ID: " + request.getCaptchaId());

        // 验证码验证
        if (request.getCaptchaId() == null || request.getCaptchaId().isEmpty()) {
            System.out.println("验证码ID为空");
            return Result.error("请先获取验证码");
        }
        if (request.getCaptcha() == null || request.getCaptcha().isEmpty()) {
            System.out.println("验证码为空");
            return Result.error("请输入验证码");
        }
        if (!captchaUtil.verifyCaptcha(request.getCaptchaId(), request.getCaptcha())) {
            System.out.println("验证码验证失败");
            return Result.error("验证码错误");
        }

        StudentUser user = studentUserService.login(request.getUsername(), request.getPassword());
        if (user == null) {
            System.out.println("用户不存在或密码错误");
            return Result.error("用户名或密码错误");
        }

        if (user.getStatus() == 0) {
            System.out.println("账号已被禁用");
            return Result.error("账号已被禁用");
        }

        try {
            // 生成真正的JWT token
            System.out.println("开始生成JWT token...");
            String token = jwtUtil.generateToken(user.getId(), user.getUsername());
            System.out.println("JWT token生成成功: " + token.substring(0, Math.min(30, token.length())) + "...");
            
            Map<String, Object> data = new HashMap<>();
            data.put("token", token);
            data.put("userInfo", user);
            
            studentUserService.updateLastLoginTime(user.getId());
            
            System.out.println("===== 登录成功 =====");
            System.out.println("用户: " + user.getUsername());
            return Result.success(data);
        } catch (Exception e) {
            System.out.println("===== 登录异常 =====");
            e.printStackTrace();
            return Result.error("登录失败: " + e.getMessage());
        }
    }

    @PostMapping("/register")
    public Result<String> register(@RequestBody RegisterRequest request) {
        if (!request.getPassword().equals(request.getConfirmPassword())) {
            return Result.error("两次输入的密码不一致");
        }

        String codeKey = request.getPhone() + ":" + request.getType();
        SmsCodeStore store = SMS_CODE_STORE.get(codeKey);
        if (store == null || System.currentTimeMillis() > store.getExpireTime()) {
            SMS_CODE_STORE.remove(codeKey);
            return Result.error("验证码错误");
        }
        if (!store.getCode().equals(request.getCode())) {
            return Result.error("验证码错误");
        }

        LambdaQueryWrapper<StudentUser> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(StudentUser::getStudentNo, request.getStudentNo());
        if (studentUserService.getOne(wrapper) != null) {
            return Result.error("学号已存在");
        }

        wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(StudentUser::getUsername, request.getUsername());
        if (studentUserService.getOne(wrapper) != null) {
            return Result.error("用户名已存在");
        }

        StudentUser user = new StudentUser();
        user.setUsername(request.getUsername());
        user.setPassword(request.getPassword());
        user.setPhone(request.getPhone());
        user.setEmail(request.getEmail());
        user.setStudentNo(request.getStudentNo());
        user.setRealName(request.getRealName());
        studentUserService.register(user);
        
        SMS_CODE_STORE.remove(codeKey);
        
        return Result.success("注册成功");
    }

    @GetMapping("/send-code")
    public Result<String> sendCode(@RequestParam String phone, @RequestParam String type) {
        Random random = new Random();
        String code = String.format("%06d", random.nextInt(1000000));
        
        String codeKey = phone + ":" + type;
        long expireTime = System.currentTimeMillis() + TimeUnit.MINUTES.toMillis(5);
        SMS_CODE_STORE.put(codeKey, new SmsCodeStore(code, expireTime));
        
        // 清理过期的验证码
        cleanExpiredSmsCode();
        
        System.out.println("===== 发送验证码 =====");
        System.out.println("手机号: " + phone);
        System.out.println("验证码: " + code);
        System.out.println("==================");
        
        return Result.success("验证码发送成功，请查看后端控制台获取验证码");
    }
    
    private void cleanExpiredSmsCode() {
        long now = System.currentTimeMillis();
        SMS_CODE_STORE.entrySet().removeIf(entry -> 
            now > entry.getValue().getExpireTime());
    }

    @GetMapping("/captcha-info")
    public Result<Map<String, String>> getCaptchaInfo() {
        CaptchaUtil.CaptchaInfo captchaInfo = captchaUtil.generateCaptcha();
        String base64Image = captchaUtil.captchaToBase64(captchaInfo.getImage());
        Map<String, String> data = new HashMap<>();
        data.put("captchaId", captchaInfo.getCaptchaId());
        data.put("image", base64Image);
        
        System.out.println("===== 生成验证码 =====");
        System.out.println("验证码ID: " + captchaInfo.getCaptchaId());
        System.out.println("验证码内容: " + captchaInfo.getCode());
        System.out.println("==================");
        
        return Result.success(data);
    }

    @PostMapping("/logout")
    public Result<String> logout() {
        return Result.success("登出成功");
    }
}
