package com.education.studentcenter.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("learning_habit")
public class LearningHabit {
    @TableId(type = IdType.AUTO)
    private Long id;
    
    private Long userId;
    
    private String studyTimePreference;
    
    private String studyStyle;
    
    private Integer dailyStudyDuration;
    
    private String studyScheduleType;
    
    private Integer isFragmented;
    
    private String preferredContentType;
    
    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createTime;
    
    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updateTime;
}
