package com.education.studentcenter.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("learning_path_progress")
public class LearningPathProgress {
    @TableId(type = IdType.AUTO)
    private Long id;
    
    private Long pathId;
    
    private Long nodeId;
    
    private Long userId;
    
    private Integer status;
    
    private Integer actualDuration;
    
    private LocalDateTime startTime;
    
    private LocalDateTime completeTime;
    
    private Integer masteryLevel;
    
    private String notes;
    
    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createTime;
    
    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updateTime;
}
