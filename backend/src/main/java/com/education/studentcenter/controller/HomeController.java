package com.education.studentcenter.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.education.studentcenter.common.Result;
import com.education.studentcenter.entity.*;
import com.education.studentcenter.mapper.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/home")
@RequiredArgsConstructor
public class HomeController {

    private final MessageMapper messageMapper;
    private final HomeworkMapper homeworkMapper;
    private final ExamMapper examMapper;
    private final CourseMapper courseMapper;
    private final CourseEnrollmentMapper courseEnrollmentMapper;
    private final LearningProgressMapper learningProgressMapper;
    private final LearningRecordMapper learningRecordMapper;
    private final com.education.studentcenter.mapper.SubmissionRecordMapper submissionRecordMapper;
    private final com.education.studentcenter.mapper.ExamRecordMapper examRecordMapper;
    private final SectionMapper sectionMapper;

    @Data
    @AllArgsConstructor
    public static class AnnouncementVO {
        private Long id;
        private String title;
        private String time;
        private String type;
        private Boolean isTop;
    }

    @Data
    @AllArgsConstructor
    public static class TodoVO {
        private Long id;
        private String title;
        private String deadline;
        private String course;
        private String status;
        private String type; // homework 或 exam
    }

    @Data
    @AllArgsConstructor
    public static class CourseProgressVO {
        private String courseName;
        private Integer progress;
        private String status;
    }

    @GetMapping("/announcements")
    public Result<List<AnnouncementVO>> getAnnouncements() {
        Long userId = getCurrentUserId();
        List<AnnouncementVO> result = new ArrayList<>();
        
        try {
            LambdaQueryWrapper<Message> wrapper = new LambdaQueryWrapper<>();
            wrapper.eq(Message::getUserId, userId)
                   .orderByDesc(Message::getCreateTime)
                   .last("LIMIT 5");
            List<Message> messages = messageMapper.selectList(wrapper);
            
            for (int i = 0; i < messages.size(); i++) {
                Message msg = messages.get(i);
                result.add(new AnnouncementVO(
                    msg.getId(),
                    msg.getTitle(),
                    msg.getCreateTime().toLocalDate().toString(),
                    msg.getType() != null ? msg.getType().toString() : "系统通知",
                    i == 0
                ));
            }
        } catch (Exception e) {
            // 如果数据库查询失败，返回空列表
        }
        return Result.success(result);
    }

    @GetMapping("/todos")
    public Result<List<TodoVO>> getTodos() {
        Long userId = getCurrentUserId();
        List<TodoVO> todos = new ArrayList<>();
        
        try {
            LocalDateTime now = LocalDateTime.now();
            
            LambdaQueryWrapper<Homework> homeworkWrapper = new LambdaQueryWrapper<>();
            homeworkWrapper.orderByAsc(Homework::getEndTime)
                           .last("LIMIT 5");
            List<Homework> homeworks = homeworkMapper.selectList(homeworkWrapper);
            
            for (Homework hw : homeworks) {
                Course course = courseMapper.selectById(hw.getCourseId());
                LambdaQueryWrapper<com.education.studentcenter.entity.SubmissionRecord> submissionWrapper = new LambdaQueryWrapper<>();
                submissionWrapper.eq(com.education.studentcenter.entity.SubmissionRecord::getBusinessType, "homework")
                                .eq(com.education.studentcenter.entity.SubmissionRecord::getBusinessId, hw.getId())
                                .eq(com.education.studentcenter.entity.SubmissionRecord::getUserId, userId);
                com.education.studentcenter.entity.SubmissionRecord submission = submissionRecordMapper.selectOne(submissionWrapper);
                
                String status = "pending";
                if (submission != null && submission.getStatus() >= 2) {
                    status = "completed";
                } else if (hw.getEndTime().isBefore(now)) {
                    status = "overdue";
                }
                
                todos.add(new TodoVO(
                    hw.getId(),
                    hw.getTitle(),
                    hw.getEndTime().format(DateTimeFormatter.ofPattern("yyyy-MM-dd")),
                    course != null ? course.getName() : "未知课程",
                    status,
                    "homework"
                ));
            }
            
            LambdaQueryWrapper<Exam> examWrapper = new LambdaQueryWrapper<>();
            examWrapper.eq(Exam::getStatus, 1)
                       .orderByAsc(Exam::getEndTime)
                       .last("LIMIT 3");
            List<Exam> exams = examMapper.selectList(examWrapper);
            
            for (Exam exam : exams) {
                Course course = courseMapper.selectById(exam.getCourseId());
                LambdaQueryWrapper<com.education.studentcenter.entity.ExamRecord> examSubmissionWrapper = new LambdaQueryWrapper<>();
                examSubmissionWrapper.eq(com.education.studentcenter.entity.ExamRecord::getExamId, exam.getId())
                                  .eq(com.education.studentcenter.entity.ExamRecord::getUserId, userId);
                com.education.studentcenter.entity.ExamRecord examRecord = examRecordMapper.selectOne(examSubmissionWrapper);
                
                String status = "pending";
                if (examRecord != null && examRecord.getStatus() >= 2) {
                    status = "completed";
                } else if (exam.getEndTime().isBefore(now)) {
                    status = "overdue";
                }
                
                todos.add(new TodoVO(
                    exam.getId(),
                    exam.getName(),
                    exam.getEndTime().format(DateTimeFormatter.ofPattern("yyyy-MM-dd")),
                    course != null ? course.getName() : "未知课程",
                    status,
                    "exam"
                ));
            }
        } catch (Exception e) {
            // 如果数据库查询失败，返回空列表
            e.printStackTrace();
        }
        
        return Result.success(todos);
    }

    @GetMapping("/statistics")
    public Result<Map<String, Object>> getStatistics() {
        Long userId = getCurrentUserId();
        Map<String, Object> result = new HashMap<>();
        List<CourseProgressVO> courseProgressList = new ArrayList<>();
        double todayHours = 0.0;
        int completedCourses = 0;
        int completedHomeworks = 0;
        
        try {
            LocalDateTime todayStart = LocalDate.now().atStartOfDay();
            LocalDateTime todayEnd = LocalDate.now().plusDays(1).atStartOfDay();
            
            LambdaQueryWrapper<LearningRecord> recordWrapper = new LambdaQueryWrapper<>();
            recordWrapper.eq(LearningRecord::getUserId, userId)
                         .ge(LearningRecord::getCreateTime, todayStart)
                         .lt(LearningRecord::getCreateTime, todayEnd);
            List<LearningRecord> todayRecords = learningRecordMapper.selectList(recordWrapper);
            int todayMinutes = todayRecords.stream().mapToInt(LearningRecord::getDuration).sum();
            todayHours = Math.round(todayMinutes / 60.0 * 10.0) / 10.0;
            
            LambdaQueryWrapper<CourseEnrollment> enrollmentWrapper = new LambdaQueryWrapper<>();
            enrollmentWrapper.eq(CourseEnrollment::getUserId, userId)
                            .eq(CourseEnrollment::getStatus, 2);
            completedCourses = Math.toIntExact(courseEnrollmentMapper.selectCount(enrollmentWrapper));
            
            LambdaQueryWrapper<com.education.studentcenter.entity.SubmissionRecord> submissionWrapper = new LambdaQueryWrapper<>();
            submissionWrapper.eq(com.education.studentcenter.entity.SubmissionRecord::getUserId, userId)
                            .eq(com.education.studentcenter.entity.SubmissionRecord::getBusinessType, "homework")
                            .ge(com.education.studentcenter.entity.SubmissionRecord::getStatus, 2);
            completedHomeworks = Math.toIntExact(submissionRecordMapper.selectCount(submissionWrapper));
            
            LambdaQueryWrapper<CourseEnrollment> allEnrollmentWrapper = new LambdaQueryWrapper<>();
            allEnrollmentWrapper.eq(CourseEnrollment::getUserId, userId);
            List<CourseEnrollment> enrollments = courseEnrollmentMapper.selectList(allEnrollmentWrapper);
            List<Long> courseIds = enrollments.stream().map(CourseEnrollment::getCourseId).collect(Collectors.toList());
            
            if (!courseIds.isEmpty()) {
                List<Course> courses = courseMapper.selectBatchIds(courseIds);
                for (Course course : courses) {
                    LambdaQueryWrapper<Section> sectionWrapper = new LambdaQueryWrapper<>();
                    sectionWrapper.eq(Section::getCourseId, course.getId());
                    List<Section> sections = sectionMapper.selectList(sectionWrapper);
                    
                    LambdaQueryWrapper<LearningProgress> progressWrapper = new LambdaQueryWrapper<>();
                    progressWrapper.eq(LearningProgress::getUserId, userId)
                                  .eq(LearningProgress::getCourseId, course.getId());
                    List<LearningProgress> progresses = learningProgressMapper.selectList(progressWrapper);
                    
                    int totalSections = sections.size();
                    int completedSections = (int) progresses.stream().filter(p -> p.getStatus() == 2).count();
                    int progress = totalSections > 0 ? (completedSections * 100 / totalSections) : 0;
                    
                    String status = progress >= 90 ? "success" : "active";
                    courseProgressList.add(new CourseProgressVO(course.getName(), Math.min(progress, 100), status));
                }
            }
        } catch (Exception e) {
            // 如果数据库查询失败，返回空数据
        }
        
        result.put("todayStudyHours", todayHours);
        result.put("completedCourses", completedCourses);
        result.put("completedHomeworks", completedHomeworks);
        result.put("badges", 0);
        result.put("courseProgress", courseProgressList);
        
        return Result.success(result);
    }

    private Long getCurrentUserId() {
        try {
            org.springframework.security.core.Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            if (authentication != null) {
                Object principal = authentication.getPrincipal();
                if (principal instanceof StudentUser) {
                    return ((StudentUser) principal).getId();
                }
            }
        } catch (Exception e) {
            // 忽略异常，返回默认用户ID
        }
        return 1L;
    }
}
