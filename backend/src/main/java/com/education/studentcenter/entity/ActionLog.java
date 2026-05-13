package com.education.studentcenter.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("action_log")
public class ActionLog {
    @TableId(type = IdType.AUTO)
    private Long id;

    private String businessType;

    private Long businessId;

    private Long recordId;

    private Long userId;

    private String actionType;

    private String details;

    private String ipAddress;

    private String userAgent;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createTime;
}
