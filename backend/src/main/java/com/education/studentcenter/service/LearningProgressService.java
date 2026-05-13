package com.education.studentcenter.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.education.studentcenter.entity.LearningProgress;
import java.util.List;
import java.util.Map;

public interface LearningProgressService extends IService<LearningProgress> {
    Map<String, Object> getCourseProgress(Long courseId, Long userId);
    boolean updateProgress(Long sectionId, Long userId, Integer position, Integer duration);
    boolean completeProgress(Long sectionId, Long userId);
    boolean completeChapter(Long chapterId, Long userId);
    List<LearningProgress> getProgressByCourseId(Long courseId, Long userId);
}
