package com.education.studentcenter.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.education.studentcenter.entity.ScoreStatistics;
import com.education.studentcenter.mapper.ScoreStatisticsMapper;
import com.education.studentcenter.service.ScoreStatisticsService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class ScoreStatisticsServiceImpl extends ServiceImpl<ScoreStatisticsMapper, ScoreStatistics> implements ScoreStatisticsService {

    @Override
    public ScoreStatistics getByRelation(Long courseId, Integer type, Long relationId) {
        LambdaQueryWrapper<ScoreStatistics> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ScoreStatistics::getCourseId, courseId)
               .eq(ScoreStatistics::getType, type)
               .eq(ScoreStatistics::getRelationId, relationId);
        return this.getOne(wrapper);
    }
}
