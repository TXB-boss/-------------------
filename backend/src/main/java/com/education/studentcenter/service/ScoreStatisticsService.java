package com.education.studentcenter.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.education.studentcenter.entity.ScoreStatistics;

public interface ScoreStatisticsService extends IService<ScoreStatistics> {
    ScoreStatistics getByRelation(Long courseId, Integer type, Long relationId);
}
