package com.education.studentcenter.service;

import com.education.studentcenter.entity.LearningProfile;
import com.education.studentcenter.entity.LearningBehavior;
import java.util.List;
import java.util.Map;

public interface LearningAnalysisService {
    LearningProfile getLearningProfile(Long userId);
    List<LearningBehavior> getLearningBehaviors(Long userId);
    Map<String, Object> getLearningStatistics(Long userId);
    List<Map<String, Object>> getKnowledgeMastery(Long userId);
    List<String> getLearningSuggestions(Long userId);
}
