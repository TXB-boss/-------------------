package com.education.studentcenter.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("learning_progress")
public class LearningProgress {
    @TableId(type = IdType.AUTO)
    private Long id;

    private Long userId;

    private Long courseId;

    private Long sectionId;

    private Long chapterId;

    private Integer status;

    private Integer progressPercent;

    private Integer watchDuration;

    private Integer totalDuration;

    private Integer lastPosition;

    private LocalDateTime lastLearnAt;

    private LocalDateTime completedAt;
}
