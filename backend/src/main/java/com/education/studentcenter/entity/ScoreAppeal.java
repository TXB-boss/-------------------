package com.education.studentcenter.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("score_appeal")
public class ScoreAppeal {
    @TableId(type = IdType.AUTO)
    private Long id;

    private Long userId;

    private Long scoreId;

    private Integer type;

    private String title;

    private String content;

    private String evidenceUrl;

    private Integer status;

    private String reply;

    private Long repliedBy;

    private LocalDateTime repliedAt;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createTime;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updateTime;
}
