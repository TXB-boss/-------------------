package com.education.studentcenter.dto;

import com.education.studentcenter.entity.Resource;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class ResourceFavoriteVO {
    private Long id;
    private Long userId;
    private Long resourceId;
    private LocalDateTime createTime;
    private Resource resource;
}
