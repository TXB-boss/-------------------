package com.education.studentcenter.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("section")
public class Section {
    @TableId(type = IdType.AUTO)
    private Long id;

    private Long chapterId;

    private Long courseId;

    private String title;

    private String description;

    private Integer sortOrder;

    private Integer duration;

    private String resourceType;

    private String resourceUrl;

    private Integer isFree;

    @TableLogic
    private Integer deleted;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createTime;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updateTime;
}
