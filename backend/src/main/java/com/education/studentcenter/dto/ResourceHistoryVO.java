package com.education.studentcenter.dto;

import com.education.studentcenter.entity.Resource;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class ResourceHistoryVO {
    private Long id;
    private Long userId;
    private Long resourceId;
    private Integer viewDuration;
    private Integer lastPosition;
    private LocalDateTime createTime;
    private Resource resource;
}
