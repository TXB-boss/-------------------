package com.education.studentcenter.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("training_progress")
public class TrainingProgress {
    @TableId(type = IdType.AUTO)
    private Long id;
    private Long teamId;
    private Long trainingId;
    private String stage;
    private String description;
    private Integer progressPercent;
    private Long createdBy;
    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createTime;
}
