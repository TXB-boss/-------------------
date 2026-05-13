package com.education.studentcenter.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.education.studentcenter.entity.StudentUser;

public interface StudentUserService extends IService<StudentUser> {
    StudentUser login(String username, String password);
    StudentUser register(StudentUser studentUser);
    void updateLastLoginTime(Long userId);
    StudentUser getCurrentUser(Long userId);
    StudentUser updateUserInfo(StudentUser user);
    boolean updatePassword(Long userId, String oldPassword, String newPassword);
}
