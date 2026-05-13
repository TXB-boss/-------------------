package com.education.studentcenter.controller;

import com.education.studentcenter.common.Result;
import com.education.studentcenter.entity.StudentUser;
import com.education.studentcenter.service.StudentUserService;
import com.education.studentcenter.util.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/user")
@RequiredArgsConstructor
public class UserController {
    private final StudentUserService studentUserService;
    private final JwtUtil jwtUtil;

    @GetMapping("/info")
    public Result<StudentUser> getUserInfo(@RequestHeader("Authorization") String authHeader) {
        try {
            String token = authHeader.replace("Bearer ", "");
            Long userId = jwtUtil.getUserIdFromToken(token);
            StudentUser user = studentUserService.getCurrentUser(userId);
            if (user != null) {
                user.setPassword(null); // 不返回密码
                return Result.success(user);
            }
            return Result.error("用户不存在");
        } catch (Exception e) {
            return Result.error("获取用户信息失败: " + e.getMessage());
        }
    }

    @PutMapping("/info")
    public Result<StudentUser> updateUserInfo(@RequestHeader("Authorization") String authHeader, @RequestBody StudentUser user) {
        try {
            String token = authHeader.replace("Bearer ", "");
            Long userId = jwtUtil.getUserIdFromToken(token);
            user.setId(userId);
            StudentUser updatedUser = studentUserService.updateUserInfo(user);
            if (updatedUser != null) {
                updatedUser.setPassword(null);
                return Result.success(updatedUser);
            }
            return Result.error("更新失败");
        } catch (Exception e) {
            return Result.error("更新用户信息失败: " + e.getMessage());
        }
    }

    @PutMapping("/password")
    public Result<String> updatePassword(@RequestHeader("Authorization") String authHeader, @RequestBody Map<String, String> passwordData) {
        try {
            String token = authHeader.replace("Bearer ", "");
            Long userId = jwtUtil.getUserIdFromToken(token);
            String oldPassword = passwordData.get("oldPassword");
            String newPassword = passwordData.get("newPassword");
            
            boolean success = studentUserService.updatePassword(userId, oldPassword, newPassword);
            if (success) {
                return Result.success("密码修改成功");
            }
            return Result.error("原密码错误");
        } catch (Exception e) {
            return Result.error("密码修改失败: " + e.getMessage());
        }
    }
}
