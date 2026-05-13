package com.education.studentcenter.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@TableName("experiment")
public class Experiment {
    @TableId(type = IdType.AUTO)
    private Long id;

    private Long courseId;

    private String name;

    private String description;

    private String purpose;

    private String steps;

    private String environment;

    private String requirement;

    private String templateUrl;

    private BigDecimal totalScore;

    private LocalDateTime startTime;

    private LocalDateTime endTime;

    private Integer status;

    private Long createdBy;

    @TableLogic
    private Integer deleted;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createTime;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updateTime;
}
