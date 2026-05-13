package com.education.studentcenter.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@TableName("training_submission")
public class TrainingSubmission {
    @TableId(type = IdType.AUTO)
    private Long id;
    private Long teamId;
    private Long trainingId;
    private String reportUrl;
    private String reportContent;
    private String demoUrl;
    private LocalDateTime submitTime;
    private BigDecimal score;
    private String comment;
    private LocalDateTime gradeTime;
    private Long gradedBy;
    private Integer status;
    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createTime;
    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updateTime;
}
