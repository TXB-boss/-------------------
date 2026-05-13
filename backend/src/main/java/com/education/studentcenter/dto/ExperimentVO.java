package com.education.studentcenter.dto;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class ExperimentVO {
    private Long id;
    private Long courseId;
    private String name;
    private String description;
    private String purpose;
    private String steps;
    private String environment;
    private String requirement;
    private String templateUrl;
    private BigDecimal totalScore;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private Integer status;
    private Long createdBy;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;

    // 任务相关信息
    private Long taskId;
    private Integer taskStatus;
    private LocalDateTime taskStartTime;
    private LocalDateTime taskSubmitTime;
    private BigDecimal taskScore;
    private String taskComment;
}
