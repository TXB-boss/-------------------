package com.education.studentcenter.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@TableName("score_statistics")
public class ScoreStatistics {
    @TableId(type = IdType.AUTO)
    private Long id;

    private Long courseId;

    private Integer type;

    private Long relationId;

    private Integer totalCount;

    private BigDecimal avgScore;

    private BigDecimal maxScore;

    private BigDecimal minScore;

    private Integer passCount;

    private BigDecimal passRate;

    private Integer excellentCount;

    private BigDecimal excellentRate;

    private String scoreDistribution;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createTime;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updateTime;
}
