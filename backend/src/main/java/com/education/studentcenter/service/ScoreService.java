package com.education.studentcenter.service;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.education.studentcenter.entity.Score;
import java.util.Map;

public interface ScoreService extends IService<Score> {
    Page<Score> getScoresByType(Long userId, Integer type, Integer page, Integer size);
    Map<String, Object> getStatistics(Long userId, Long courseId, Integer type);
    Map<String, Object> getTranscript(Long userId, String semester);
}
