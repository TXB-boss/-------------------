package com.education.studentcenter.service;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.education.studentcenter.entity.Recommendation;
import java.util.List;
import java.util.Map;

public interface RecommendationService extends IService<Recommendation> {
    Page<Recommendation> getRecommendations(Long userId, Integer page, Integer size);
    
    Page<Recommendation> getRecommendationsByType(Long userId, String type, Integer page, Integer size);
    
    boolean updateRecommendationStatus(Long id, Integer status);
    
    List<Map<String, Object>> getRecommendedCourses(Long userId);
    
    List<Map<String, Object>> getRecommendedResources(Long userId);
    
    List<String> getLearningWarnings(Long userId);
}

