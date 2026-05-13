package com.education.studentcenter.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@TableName("homework")
public class Homework {
    @TableId(type = IdType.AUTO)
    private Long id;

    private Long courseId;

    private Long chapterId;

    private String title;

    private String description;

    private String content;

    private BigDecimal totalScore;

    private BigDecimal passScore;

    private LocalDateTime startTime;

    private LocalDateTime endTime;

    private Integer allowLate;

    private BigDecimal latePenalty;

    private Integer submitType;

    private Integer autoGrade;

    private Integer status;

    private Long createdBy;

    @TableLogic
    private Integer deleted;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createTime;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updateTime;
}
