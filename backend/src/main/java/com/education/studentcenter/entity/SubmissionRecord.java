package com.education.studentcenter.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@TableName("submission_record")
public class SubmissionRecord {
    @TableId(type = IdType.AUTO)
    private Long id;

    private String businessType;

    private Long businessId;

    private Long userId;

    private Long paperId;

    private Integer version;

    private Integer status;

    private BigDecimal totalScore;

    private BigDecimal objectiveScore;

    private BigDecimal subjectiveScore;

    @TableField("`rank`")
    private Integer rank;

    private Integer enterCount;

    private Integer cheatScreenCount;

    private Integer isLate;

    private LocalDateTime enterTime;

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
