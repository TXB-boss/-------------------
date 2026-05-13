package com.education.studentcenter.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.education.studentcenter.entity.Course;
import com.education.studentcenter.entity.CourseEnrollment;
import com.education.studentcenter.entity.LearningProgress;
import com.education.studentcenter.entity.Section;
import com.education.studentcenter.mapper.CourseMapper;
import com.education.studentcenter.service.CourseEnrollmentService;
import com.education.studentcenter.service.CourseService;
import com.education.studentcenter.service.LearningProgressService;
import com.education.studentcenter.service.SectionService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class CourseServiceImpl extends ServiceImpl<CourseMapper, Course> implements CourseService {
    private final CourseEnrollmentService courseEnrollmentService;
    private final LearningProgressService learningProgressService;
    private final SectionService sectionService;

    @Override
    public Page<Map<String, Object>> getMyCourses(Long userId, Integer status, Integer page, Integer size) {
        Page<Map<String, Object>> resultPage = new Page<>(page, size);
        
        LambdaQueryWrapper<CourseEnrollment> enrollmentWrapper = new LambdaQueryWrapper<>();
        enrollmentWrapper.eq(CourseEnrollment::getUserId, userId)
                        .eq(CourseEnrollment::getStatus, 1);
        if (status != null && status != -1) {
            if (status == -2) {
                enrollmentWrapper.eq(CourseEnrollment::getIsFavorite, 1);
            }
        }
        
        Page<CourseEnrollment> enrollmentPage = courseEnrollmentService.page(new Page<>(page, size), enrollmentWrapper);
        
        List<Map<String, Object>> records = new ArrayList<>();
        for (CourseEnrollment enrollment : enrollmentPage.getRecords()) {
            Course course = this.getById(enrollment.getCourseId());
            if (course != null) {
                // 根据课程状态筛选
                if (status != null && status != -1 && status != -2) {
                    if (!course.getStatus().equals(status)) {
                        continue;
                    }
                }
                
                Map<String, Object> map = new HashMap<>();
                map.put("id", course.getId());
                map.put("courseCode", course.getCourseCode());
                map.put("name", course.getName());
                map.put("description", course.getDescription());
                map.put("coverUrl", course.getCoverUrl());
                map.put("teacherId", course.getTeacherId());
                map.put("teacherName", course.getTeacherName());
                map.put("credit", course.getCredit());
                map.put("totalHours", course.getTotalHours());
                map.put("semester", course.getSemester());
                map.put("status", course.getStatus());
                map.put("isFavorite", enrollment.getIsFavorite());
                
                // 计算真实的课程进度
                int progress = calculateCourseProgress(course.getId(), userId);
                map.put("progress", progress);
                
                records.add(map);
            }
        }
        
        resultPage.setRecords(records);
        // 由于我们在内存中进行了筛选，需要重新计算总数
        resultPage.setTotal((long) records.size());
        resultPage.setSize(size);
        resultPage.setCurrent(page);
        
        return resultPage;
    }
    
    private int calculateCourseProgress(Long courseId, Long userId) {
        // 获取课程的所有小节
        LambdaQueryWrapper<Section> sectionWrapper = new LambdaQueryWrapper<>();
        sectionWrapper.eq(Section::getCourseId, courseId);
        List<Section> allSections = sectionService.list(sectionWrapper);
        int totalSections = allSections.size();
        
        if (totalSections == 0) {
            return 0;
        }
        
        // 获取用户的学习进度
        LambdaQueryWrapper<LearningProgress> progressWrapper = new LambdaQueryWrapper<>();
        progressWrapper.eq(LearningProgress::getCourseId, courseId)
                      .eq(LearningProgress::getUserId, userId);
        List<LearningProgress> progresses = learningProgressService.list(progressWrapper);
        
        // 计算已完成的小节数
        int completedSections = 0;
        for (LearningProgress progress : progresses) {
            if (progress.getStatus() == 2) {
                completedSections++;
            }
        }
        
        return (completedSections * 100 / totalSections);
    }

    @Override
    public Course getCourseDetail(Long courseId) {
        return this.getById(courseId);
    }

    @Override
    public boolean toggleFavorite(Long courseId, Long userId, boolean isFavorite) {
        LambdaQueryWrapper<CourseEnrollment> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(CourseEnrollment::getCourseId, courseId)
                .eq(CourseEnrollment::getUserId, userId);
        CourseEnrollment enrollment = courseEnrollmentService.getOne(wrapper);
        if (enrollment != null) {
            enrollment.setIsFavorite(isFavorite ? 1 : 0);
            return courseEnrollmentService.updateById(enrollment);
        }
        return false;
    }
}
