package com.education.studentcenter.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("study_group_member")
public class StudyGroupMember {
    @TableId(type = IdType.AUTO)
    private Long id;
    
    private Long groupId;
    
    private Long userId;
    
    private String role;
    
    private LocalDateTime joinTime;
    
    private Integer status;
    
    private Integer isDeleted;
}
