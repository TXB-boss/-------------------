package com.education.studentcenter.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.education.studentcenter.entity.Exam;
import com.education.studentcenter.entity.ExamQuestion;
import com.education.studentcenter.entity.ExamRecord;
import com.education.studentcenter.entity.ExamAnswer;
import java.util.Map;
import java.util.List;

public interface ExamService extends IService<Exam> {
    Page<Map<String, Object>> getMyExams(Long userId, Integer courseId, Integer status, Integer page, Integer size);
    Map<String, Object> getExamDetail(Long examId, Long userId);
    List<ExamQuestion> getQuestions(Long examId);
    Map<String, Object> enterExam(Long examId, Long userId, String ipAddress, String userAgent);
    boolean saveAnswer(Long recordId, Long questionId, String answer, Boolean isMarked);
    boolean submitExam(Long recordId, String ipAddress, String userAgent);
    Map<String, Object> getExamResult(Long examId, Long userId);
    boolean logAction(Long recordId, String actionType, String details, String ipAddress, String userAgent);
}
