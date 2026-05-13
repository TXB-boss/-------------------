package com.education.studentcenter.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.education.studentcenter.entity.*;
import com.education.studentcenter.mapper.*;
import com.education.studentcenter.service.LearningAnalysisService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;

@Service
@RequiredArgsConstructor
public class LearningAnalysisServiceImpl implements LearningAnalysisService {

    private final LearningProfileMapper learningProfileMapper;
    private final LearningBehaviorMapper learningBehaviorMapper;
    private final LearningProgressMapper learningProgressMapper;
    private final LearningRecordMapper learningRecordMapper;
    private final LearningHabitMapper learningHabitMapper;
    private final LearningGoalMapper learningGoalMapper;
    private final LearningWarningMapper learningWarningMapper;

    @Override
    public LearningProfile getLearningProfile(Long userId) {
        LambdaQueryWrapper<LearningProfile> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(LearningProfile::getUserId, userId);
        LearningProfile profile = learningProfileMapper.selectOne(wrapper);
        if (profile == null) {
            profile = new LearningProfile();
            profile.setUserId(userId);
            profile.setTotalStudyHours(BigDecimal.ZERO);
            profile.setTotalCourses(0);
            profile.setCompletedCourses(0);
            profile.setAvgScore(BigDecimal.ZERO);
        }
        return profile;
    }

    @Override
    public List<LearningBehavior> getLearningBehaviors(Long userId) {
        LambdaQueryWrapper<LearningBehavior> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(LearningBehavior::getUserId, userId).orderByDesc(LearningBehavior::getCreateTime);
        return learningBehaviorMapper.selectList(wrapper);
    }

    @Override
    public Map<String, Object> getLearningStatistics(Long userId) {
        Map<String, Object> stats = new HashMap<>();
        
        LearningProfile profile = getLearningProfile(userId);
        stats.put("totalStudyHours", profile.getTotalStudyHours());
        stats.put("totalCourses", profile.getTotalCourses());
        stats.put("completedCourses", profile.getCompletedCourses());
        stats.put("avgScore", profile.getAvgScore());
        
        LambdaQueryWrapper<LearningBehavior> behaviorWrapper = new LambdaQueryWrapper<>();
        behaviorWrapper.eq(LearningBehavior::getUserId, userId);
        long behaviorCount = learningBehaviorMapper.selectCount(behaviorWrapper);
        stats.put("totalBehaviors", behaviorCount);
        
        LambdaQueryWrapper<LearningProgress> progressWrapper = new LambdaQueryWrapper<>();
        progressWrapper.eq(LearningProgress::getUserId, userId).eq(LearningProgress::getStatus, 2);
        long completedSections = learningProgressMapper.selectCount(progressWrapper);
        stats.put("completedSections", completedSections);
        
        return stats;
    }

    @Override
    public List<Map<String, Object>> getKnowledgeMastery(Long userId) {
        List<Map<String, Object>> masteryList = new ArrayList<>();
        
        LambdaQueryWrapper<LearningProgress> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(LearningProgress::getUserId, userId).isNotNull(LearningProgress::getChapterId);
        List<LearningProgress> progressList = learningProgressMapper.selectList(wrapper);
        
        Map<Long, List<LearningProgress>> chapterProgressMap = new HashMap<>();
        for (LearningProgress progress : progressList) {
            if (progress.getChapterId() != null) {
                chapterProgressMap.computeIfAbsent(progress.getChapterId(), k -> new ArrayList<>()).add(progress);
            }
        }
        
        for (Map.Entry<Long, List<LearningProgress>> entry : chapterProgressMap.entrySet()) {
            Map<String, Object> mastery = new HashMap<>();
            mastery.put("chapterId", entry.getKey());
            
            List<LearningProgress> progresses = entry.getValue();
            double totalMastery = 0.0;
            for (LearningProgress p : progresses) {
                totalMastery += p.getProgressPercent() / 100.0;
            }
            double avgMastery = progresses.isEmpty() ? 0.0 : totalMastery / progresses.size();
            
            mastery.put("mastery", Math.round(avgMastery * 100.0) / 100.0);
            masteryList.add(mastery);
        }
        
        if (masteryList.isEmpty()) {
            Map<String, Object> defaultItem = new HashMap<>();
            defaultItem.put("knowledgePoint", "基础学习");
            defaultItem.put("mastery", 0.5);
            masteryList.add(defaultItem);
        }
        
        return masteryList;
    }

    @Override
    public List<String> getLearningSuggestions(Long userId) {
        List<String> suggestions = new ArrayList<>();
        
        LearningProfile profile = getLearningProfile(userId);
        LearningHabit habit = learningHabitMapper.selectOne(
            new LambdaQueryWrapper<LearningHabit>().eq(LearningHabit::getUserId, userId)
        );
        
        if (profile.getTotalStudyHours() != null && profile.getTotalStudyHours().compareTo(new BigDecimal("10")) < 0) {
            suggestions.add("建议增加学习时长，积累更多学习经验");
        }
        
        if (habit != null && habit.getDailyStudyDuration() != null && habit.getDailyStudyDuration() < 60) {
            suggestions.add("建议每日学习时间不少于1小时");
        }
        
        if (profile.getAvgScore() != null && profile.getAvgScore().compareTo(new BigDecimal("70")) < 0) {
            suggestions.add("建议重点复习已学内容，巩固基础知识");
        }
        
        LambdaQueryWrapper<LearningGoal> goalWrapper = new LambdaQueryWrapper<>();
        goalWrapper.eq(LearningGoal::getUserId, userId).eq(LearningGoal::getStatus, 0);
        long pendingGoals = learningGoalMapper.selectCount(goalWrapper);
        if (pendingGoals > 0) {
            suggestions.add("您有" + pendingGoals + "个待完成的学习目标，建议优先完成");
        }
        
        if (suggestions.isEmpty()) {
            suggestions.add("您的学习状态良好，继续保持！");
            suggestions.add("可以尝试学习一些进阶内容来提升自己");
        }
        
        return suggestions;
    }
}
