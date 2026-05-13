package com.education.studentcenter.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@TableName("learning_path_node")
public class LearningPathNode {
    @TableId(type = IdType.AUTO)
    private Long id;
    
    private Long pathId;
    
    private Long parentNodeId;
    
    private String nodeType;
    
    private Long relatedId;
    
    private String title;
    
    private String description;
    
    private Integer estimatedDuration;
    
    private Integer difficulty;
    
    private Integer sortOrder;
    
    private LocalDate plannedDate;
    
    private Integer isKeyPoint;
    
    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createTime;
    
    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updateTime;
}
