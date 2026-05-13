package com.education.studentcenter.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.education.studentcenter.common.Result;
import com.education.studentcenter.entity.StudentUser;
import com.education.studentcenter.mapper.StudentUserMapper;
import com.education.studentcenter.service.StudentUserService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/test")
@RequiredArgsConstructor
public class TestController {
    private final StudentUserService studentUserService;
    private final StudentUserMapper studentUserMapper;
    private final PasswordEncoder passwordEncoder;

    @PostMapping("/reset-password")
    public Result<String> resetPassword(@RequestParam String username, @RequestParam String newPassword) {
        LambdaQueryWrapper<StudentUser> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(StudentUser::getUsername, username)
                .or()
                .eq(StudentUser::getStudentNo, username)
                .or()
                .eq(StudentUser::getPhone, username);
        
        StudentUser user = studentUserService.getOne(wrapper);
        if (user == null) {
            return Result.error("用户不存在");
        }
        
        user.setPassword(passwordEncoder.encode(newPassword));
        studentUserService.updateById(user);
        
        return Result.success("密码重置成功！用户名: " + username + ", 新密码: " + newPassword);
    }

    @GetMapping("/users")
    public Result<?> listUsers() {
        return Result.success(studentUserService.list());
    }
}
