package com.education.studentcenter.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("group_shared_resource")
public class GroupSharedResource {
    @TableId(type = IdType.AUTO)
    private Long id;
    
    private Long groupId;
    
    private Long uploaderId;
    
    private String title;
    
    private String fileUrl;
    
    private Long fileSize;
    
    private Integer isDeleted;
    
    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createTime;
}
