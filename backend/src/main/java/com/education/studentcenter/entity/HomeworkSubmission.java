package com.education.studentcenter.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@TableName("homework_submission")
public class HomeworkSubmission {
    @TableId(type = IdType.AUTO)
    private Long id;

    private Long homeworkId;

    private Long userId;

    private Integer status;

    private BigDecimal totalScore;

    private Integer isLate;

    private LocalDateTime submitTime;

    private LocalDateTime gradeTime;

    private Long gradedBy;

    private String comment;

    @TableLogic
    private Integer deleted;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createTime;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updateTime;
}
