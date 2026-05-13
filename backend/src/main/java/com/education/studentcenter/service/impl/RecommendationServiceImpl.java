package com.education.studentcenter.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.education.studentcenter.entity.Recommendation;
import com.education.studentcenter.mapper.RecommendationMapper;
import com.education.studentcenter.service.RecommendationService;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class RecommendationServiceImpl extends ServiceImpl<RecommendationMapper, Recommendation> implements RecommendationService {

    @Override
    public Page<Recommendation> getRecommendations(Long userId, Integer page, Integer size) {
        Page<Recommendation> pageParam = new Page<>(page, size);
        LambdaQueryWrapper<Recommendation> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Recommendation::getUserId, userId)
                .orderByDesc(Recommendation::getPriority)
                .orderByDesc(Recommendation::getCreateTime);
        return this.page(pageParam, wrapper);
    }

    @Override
    public Page<Recommendation> getRecommendationsByType(Long userId, String type, Integer page, Integer size) {
        Page<Recommendation> pageParam = new Page<>(page, size);
        LambdaQueryWrapper<Recommendation> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Recommendation::getUserId, userId)
                .eq(Recommendation::getRecommendationType, type)
                .orderByDesc(Recommendation::getPriority)
                .orderByDesc(Recommendation::getCreateTime);
        return this.page(pageParam, wrapper);
    }

    @Override
    public boolean updateRecommendationStatus(Long id, Integer status) {
        Recommendation recommendation = this.getById(id);
        if (recommendation != null) {
            recommendation.setStatus(status);
            return this.updateById(recommendation);
        }
        return false;
    }

    @Override
    public List<Map<String, Object>> getRecommendedCourses(Long userId) {
        List<Map<String, Object>> courses = new ArrayList<>();
        Map<String, Object> course1 = new HashMap<>();
        course1.put("id", 1);
        course1.put("name", "Spring Boot实战");
        course1.put("reason", "基于您的学习偏好推荐");
        courses.add(course1);
        Map<String, Object> course2 = new HashMap<>();
        course2.put("id", 2);
        course2.put("name", "微服务架构设计");
        course2.put("reason", "与您的学习记录相关");
        courses.add(course2);
        return courses;
    }

    @Override
    public List<Map<String, Object>> getRecommendedResources(Long userId) {
        List<Map<String, Object>> resources = new ArrayList<>();
        Map<String, Object> resource1 = new HashMap<>();
        resource1.put("id", 1);
        resource1.put("name", "Java核心技术文档");
        resource1.put("reason", "与您正在学习的内容相关");
        resources.add(resource1);
        Map<String, Object> resource2 = new HashMap<>();
        resource2.put("id", 2);
        resource2.put("name", "Spring Cloud入门教程");
        resource2.put("reason", "为您的进阶学习推荐");
        resources.add(resource2);
        return resources;
    }

    @Override
    public List<String> getLearningWarnings(Long userId) {
        List<String> warnings = new ArrayList<>();
        warnings.add("您已3天未学习，请保持学习节奏");
        warnings.add("有一门课程即将截止，请尽快完成");
        return warnings;
    }
}

