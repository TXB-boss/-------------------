package com.education.studentcenter.service;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.education.studentcenter.entity.LearningBehavior;

public interface LearningRecordService extends IService<LearningBehavior> {
    Page<LearningBehavior> getMyRecords(Long userId, Long courseId, String startTime, String endTime, Integer page, Integer size);
    boolean addRecord(Long userId, Long courseId, Long sectionId, String actionType, Integer duration, String details);
}
