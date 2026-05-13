package com.education.studentcenter.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("group_collaborative_note")
public class GroupCollaborativeNote {
    @TableId(type = IdType.AUTO)
    private Long id;
    
    private Long groupId;
    
    private Long creatorId;
    
    private String title;
    
    private String content;
    
    private Integer isDeleted;
    
    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createTime;
    
    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updateTime;
}
