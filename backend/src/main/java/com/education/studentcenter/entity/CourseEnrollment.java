package com.education.studentcenter.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("course_enrollment")
public class CourseEnrollment {
    @TableId(type = IdType.AUTO)
    private Long id;

    private Long courseId;

    private Long userId;

    private Integer isFavorite;

    private LocalDateTime enrollTime;

    private Integer status;
}
