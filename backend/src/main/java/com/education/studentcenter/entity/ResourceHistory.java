package com.education.studentcenter.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("resource_history")
public class ResourceHistory {
    @TableId(type = IdType.AUTO)
    private Long id;

    private Long userId;

    private Long resourceId;

    private Integer viewDuration;

    private Integer lastPosition;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createTime;
}
