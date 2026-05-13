package com.education.studentcenter.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("resource")
public class Resource {
    @TableId(type = IdType.AUTO)
    private Long id;

    private Long categoryId;

    private Long courseId;

    private Long knowledgePointId;

    private String title;

    private String description;

    private String type;

    private String fileUrl;

    private Long fileSize;

    private String fileName;

    private String coverUrl;

    private Integer duration;

    private Integer viewCount;

    private Integer downloadCount;

    private Long uploadedBy;

    private Integer isPublic;

    @TableLogic
    private Integer deleted;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createTime;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updateTime;
}
