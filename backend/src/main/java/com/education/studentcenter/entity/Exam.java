package com.education.studentcenter.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@TableName("exam")
public class Exam {
    @TableId(type = IdType.AUTO)
    private Long id;

    private Long courseId;

    private String name;

    private String description;

    private Integer type;

    private BigDecimal totalScore;

    private BigDecimal passScore;

    private Integer duration;

    private LocalDateTime startTime;

    private LocalDateTime endTime;

    private LocalDateTime enterTime;

    private Integer maxEnterCount;

    private Integer allowCheatScreenCount;

    private Integer autoSubmit;

    private Integer showAnswer;

    private Integer showScore;

    private Integer status;

    private Long createdBy;

    @TableLogic
    private Integer deleted;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createTime;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updateTime;
}
