package com.education.studentcenter.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.education.studentcenter.entity.StudentUser;
import com.education.studentcenter.mapper.StudentUserMapper;
import com.education.studentcenter.service.StudentUserService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class StudentUserServiceImpl extends ServiceImpl<StudentUserMapper, StudentUser> implements StudentUserService {
    private final PasswordEncoder passwordEncoder;

    @Override
    public StudentUser login(String username, String password) {
        System.out.println("===== 登录验证 =====");
        System.out.println("尝试登录的用户名: " + username);
        
        LambdaQueryWrapper<StudentUser> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(StudentUser::getUsername, username).or().eq(StudentUser::getStudentNo, username).or().eq(StudentUser::getPhone, username);
        StudentUser user = this.getOne(wrapper);
        
        if (user == null) {
            System.out.println("未找到用户: " + username);
            return null;
        }
        
        System.out.println("找到用户: " + user.getUsername());
        System.out.println("数据库密码: " + user.getPassword());
        System.out.println("输入密码: " + password);
        System.out.println("密码匹配: " + password.equals(user.getPassword()));
        
        // 暂时关闭加密验证，直接比较明文密码
        if (password.equals(user.getPassword())) {
            System.out.println("登录验证成功");
            return user;
        }
        
        System.out.println("密码不匹配");
        return null;
    }

    @Override
    public StudentUser register(StudentUser studentUser) {
        // 暂时关闭加密，直接保存明文密码
        studentUser.setPassword(studentUser.getPassword());
        studentUser.setStatus(1);
        this.save(studentUser);
        return studentUser;
    }

    @Override
    public void updateLastLoginTime(Long userId) {
        StudentUser user = this.getById(userId);
        if (user != null) {
            user.setLastLoginTime(LocalDateTime.now());
            this.updateById(user);
        }
    }

    @Override
    public StudentUser getCurrentUser(Long userId) {
        return this.getById(userId);
    }

    @Override
    public StudentUser updateUserInfo(StudentUser user) {
        StudentUser existingUser = this.getById(user.getId());
        if (existingUser != null) {
            // 只更新允许修改的字段
            if (user.getRealName() != null) existingUser.setRealName(user.getRealName());
            if (user.getPhone() != null) existingUser.setPhone(user.getPhone());
            if (user.getEmail() != null) existingUser.setEmail(user.getEmail());
            if (user.getAvatar() != null) existingUser.setAvatar(user.getAvatar());
            if (user.getGender() != null) existingUser.setGender(user.getGender());
            if (user.getBirthday() != null) existingUser.setBirthday(user.getBirthday());
            if (user.getCollege() != null) existingUser.setCollege(user.getCollege());
            if (user.getMajor() != null) existingUser.setMajor(user.getMajor());
            if (user.getGrade() != null) existingUser.setGrade(user.getGrade());
            if (user.getClazz() != null) existingUser.setClazz(user.getClazz());
            this.updateById(existingUser);
            return existingUser;
        }
        return null;
    }

    @Override
    public boolean updatePassword(Long userId, String oldPassword, String newPassword) {
        StudentUser user = this.getById(userId);
        if (user != null && user.getPassword().equals(oldPassword)) {
            user.setPassword(newPassword);
            this.updateById(user);
            return true;
        }
        return false;
    }
}
