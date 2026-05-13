package com.education.studentcenter.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@TableName("homework_answer")
public class HomeworkAnswer {
    @TableId(type = IdType.AUTO)
    private Long id;

    private Long submissionId;

    private Long questionId;

    private String answer;

    private String fileUrl;

    private BigDecimal score;

    private String comment;

    private Integer isCorrect;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createTime;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updateTime;
}
