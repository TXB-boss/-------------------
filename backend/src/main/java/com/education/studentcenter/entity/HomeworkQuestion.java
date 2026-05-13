package com.education.studentcenter.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@TableName("homework_question")
public class HomeworkQuestion {
    @TableId(type = IdType.AUTO)
    private Long id;

    private Long homeworkId;

    private Integer type;

    private String title;

    private String options;

    private String answer;

    private String analysis;

    private BigDecimal score;

    private Integer sortOrder;

    @TableLogic
    @TableField("is_deleted")
    private Integer deleted;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createTime;
}
