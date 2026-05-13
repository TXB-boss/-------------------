package com.education.studentcenter.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("resource_favorite")
public class ResourceFavorite {
    @TableId(type = IdType.AUTO)
    private Long id;

    private Long userId;

    private Long resourceId;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createTime;
}
