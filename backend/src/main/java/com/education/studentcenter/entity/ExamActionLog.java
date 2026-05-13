package com.education.studentcenter.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("exam_action_log")
public class ExamActionLog {
    @TableId(type = IdType.AUTO)
    private Long id;

    private Long recordId;

    private Long userId;

    private String actionType;

    private String details;

    private String ipAddress;

    private String userAgent;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createTime;
}
