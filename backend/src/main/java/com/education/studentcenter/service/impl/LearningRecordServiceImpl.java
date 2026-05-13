package com.education.studentcenter.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.education.studentcenter.entity.LearningBehavior;
import com.education.studentcenter.mapper.LearningBehaviorMapper;
import com.education.studentcenter.service.LearningRecordService;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

@Service
public class LearningRecordServiceImpl extends ServiceImpl<LearningBehaviorMapper, LearningBehavior> implements LearningRecordService {
    private static final DateTimeFormatter FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");

    @Override
    public Page<LearningBehavior> getMyRecords(Long userId, Long courseId, String startTime, String endTime, Integer page, Integer size) {
        LambdaQueryWrapper<LearningBehavior> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(LearningBehavior::getUserId, userId);
        if (courseId != null) {
            wrapper.eq(LearningBehavior::getCourseId, courseId);
        }
        if (startTime != null && !startTime.isEmpty()) {
            try {
                LocalDateTime start = LocalDateTime.parse(startTime, FORMATTER);
                wrapper.ge(LearningBehavior::getCreateTime, start);
            } catch (Exception e) {
                // 日期解析失败，忽略这个条件
            }
        }
        if (endTime != null && !endTime.isEmpty()) {
            try {
                LocalDateTime end = LocalDateTime.parse(endTime, FORMATTER);
                wrapper.le(LearningBehavior::getCreateTime, end);
            } catch (Exception e) {
                // 日期解析失败，忽略这个条件
            }
        }
        wrapper.orderByDesc(LearningBehavior::getCreateTime);
        return this.page(new Page<>(page, size), wrapper);
    }

    @Override
    public boolean addRecord(Long userId, Long courseId, Long sectionId, String actionType, Integer duration, String details) {
        LearningBehavior record = new LearningBehavior();
        record.setUserId(userId);
        record.setCourseId(courseId);
        record.setSectionId(sectionId);
        record.setBehaviorType(actionType);
        record.setDuration(duration);
        record.setDetails(details);
        return this.save(record);
    }
}
