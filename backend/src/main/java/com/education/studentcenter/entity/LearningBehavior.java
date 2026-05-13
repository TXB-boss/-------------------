package com.education.studentcenter.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("learning_behavior")
public class LearningBehavior {
    @TableId(type = IdType.AUTO)
    private Long id;

    private Long userId;

    private Long courseId;

    private Long chapterId;

    private Long sectionId;

    private String behaviorType;

    private Integer duration;

    private String details;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createTime;
}
