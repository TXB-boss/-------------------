package com.education.studentcenter.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("group_discussion_reply")
public class GroupDiscussionReply {
    @TableId(type = IdType.AUTO)
    private Long id;
    
    private Long discussionId;
    
    private Long userId;
    
    private String content;
    
    private Integer isDeleted;
    
    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createTime;
}
