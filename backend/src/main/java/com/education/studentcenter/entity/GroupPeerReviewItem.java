package com.education.studentcenter.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.math.BigDecimal;

@Data
@TableName("group_peer_review_item")
public class GroupPeerReviewItem {
    @TableId(type = IdType.AUTO)
    private Long id;
    
    private Long reviewId;
    
    private String itemName;
    
    private BigDecimal score;
    
    private String comment;
}
