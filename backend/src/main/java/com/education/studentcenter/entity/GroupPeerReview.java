package com.education.studentcenter.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@TableName("group_peer_review")
public class GroupPeerReview {
    @TableId(type = IdType.AUTO)
    private Long id;
    
    private Long groupId;
    
    private Long taskId;
    
    private Long reviewerId;
    
    private Long revieweeId;
    
    private BigDecimal score;
    
    private String comment;
    
    private Integer isDeleted;
    
    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createTime;
}
