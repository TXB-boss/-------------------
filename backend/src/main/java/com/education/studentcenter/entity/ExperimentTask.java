package com.education.studentcenter.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@TableName("experiment_task")
public class ExperimentTask {
    @TableId(type = IdType.AUTO)
    private Long id;

    private Long experimentId;

    private Long userId;

    private String title;

    private String description;

    private Integer status;

    private String reportUrl;

    private String reportContent;

    private BigDecimal score;

    private String comment;

    private LocalDateTime startTime;

    private LocalDateTime submitTime;

    private LocalDateTime gradeTime;

    private Long gradedBy;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createTime;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updateTime;
}
