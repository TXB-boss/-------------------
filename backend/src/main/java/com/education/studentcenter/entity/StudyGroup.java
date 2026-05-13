package com.education.studentcenter.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("study_group")
public class StudyGroup {
    @TableId(type = IdType.AUTO)
    private Long id;
    
    private Long courseId;
    
    private Long trainingId;
    
    private String name;
    
    private String description;
    
    private String avatarUrl;
    
    private Long creatorId;
    
    private Integer maxSize;
    
    private Integer currentSize;
    
    private Integer status;
    
    private Integer isPublic;
    
    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createTime;
    
    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updateTime;
}
