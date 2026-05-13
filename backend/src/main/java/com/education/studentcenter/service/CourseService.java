package com.education.studentcenter.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.education.studentcenter.entity.Course;
import java.util.Map;

public interface CourseService extends IService<Course> {
    Page<Map<String, Object>> getMyCourses(Long userId, Integer status, Integer page, Integer size);
    Course getCourseDetail(Long courseId);
    boolean toggleFavorite(Long courseId, Long userId, boolean isFavorite);
}
