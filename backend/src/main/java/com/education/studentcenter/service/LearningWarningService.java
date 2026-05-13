package com.education.studentcenter.service;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.education.studentcenter.entity.LearningWarning;

public interface LearningWarningService extends IService<LearningWarning> {
    Page<LearningWarning> getWarningList(Long userId, Integer page, Integer size);
    
    boolean handleWarning(Long id);
}
