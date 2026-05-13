package com.education.studentcenter.dto;

import lombok.Data;

@Data
public class RegisterRequest {
    private String username;
    private String password;
    private String confirmPassword;
    private String phone;
    private String email;
    private String studentNo;
    private String realName;
    private String code;
    private String type;
}
