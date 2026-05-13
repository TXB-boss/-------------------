package com.education.studentcenter.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("learning_record")
public class LearningRecord {
    @TableId(type = IdType.AUTO)
    private Long id;

    private Long userId;

    private Long courseId;

    private Long sectionId;

    private String actionType;

    private Integer duration;

    private String details;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createTime;
}
