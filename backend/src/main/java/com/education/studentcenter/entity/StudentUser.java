package com.education.studentcenter.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@TableName("student_user")
public class StudentUser {
    @TableId(type = IdType.AUTO)
    private Long id;

    private String studentNo;

    private String username;

    private String password;

    private String phone;

    private String email;

    private String realName;

    private String avatar;

    private Integer gender;

    private LocalDate birthday;

    private String college;

    private String major;

    private String grade;

    private String clazz;

    private Integer status;

    private LocalDateTime lastLoginTime;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createTime;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updateTime;

    @TableLogic
    private Integer deleted;
}
