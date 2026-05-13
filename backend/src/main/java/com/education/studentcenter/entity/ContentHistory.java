package com.education.studentcenter.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("content_history")
public class ContentHistory {
    @TableId(type = IdType.AUTO)
    private Long id;

    private String contentType;

    private Long contentId;

    private Long userId;

    private Integer version;

    private String title;

    private String content;

    private Integer viewDuration;

    private Integer lastPosition;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createTime;
}
