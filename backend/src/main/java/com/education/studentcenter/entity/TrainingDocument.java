package com.education.studentcenter.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("training_document")
public class TrainingDocument {
    @TableId(type = IdType.AUTO)
    private Long id;
    private Long teamId;
    private Long trainingId;
    private String type;
    private String name;
    private String fileUrl;
    private Long fileSize;
    private String description;
    private Long uploadedBy;
    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createTime;
}
