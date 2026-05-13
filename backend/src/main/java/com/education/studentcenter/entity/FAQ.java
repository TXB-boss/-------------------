package com.education.studentcenter.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("faq")
public class FAQ {
    @TableId(type = IdType.AUTO)
    private Long id;

    private Long categoryId;

    private String question;

    private String answer;

    private Integer viewCount;

    private Integer sortOrder;

    private Integer isHot;

    @TableLogic(value = "0", delval = "1")
    @TableField("is_deleted")
    private Integer isDeleted;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createTime;
}
