package com.education.studentcenter.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@TableName("submission_answer")
public class SubmissionAnswer {
    @TableId(type = IdType.AUTO)
    private Long id;

    private Long recordId;

    private Long questionId;

    private Long userId;

    private String answerContent;

    private String fileUrl;

    private BigDecimal score;

    private String comment;

    private Integer isCorrect;

    private Integer isMarked;

    private Integer isAccepted;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createTime;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updateTime;
}
