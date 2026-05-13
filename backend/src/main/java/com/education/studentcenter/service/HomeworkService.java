package com.education.studentcenter.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.education.studentcenter.entity.Homework;
import com.education.studentcenter.entity.HomeworkQuestion;
import com.education.studentcenter.entity.SubmissionRecord;
import com.education.studentcenter.entity.WrongQuestion;
import java.util.Map;
import java.util.List;

public interface HomeworkService extends IService<Homework> {
    Page<Map<String, Object>> getMyHomeworks(Long userId, Integer courseId, Integer status, Integer page, Integer size);
    Map<String, Object> getHomeworkDetail(Long homeworkId, Long userId);
    List<HomeworkQuestion> getQuestions(Long homeworkId);
    SubmissionRecord getSubmission(Long homeworkId, Long userId);
    boolean saveDraft(Long homeworkId, Long userId, List<Map<String, Object>> answers);
    boolean submitHomework(Long homeworkId, Long userId, List<Map<String, Object>> answers);
    Map<String, Object> getGradedResult(Long submissionId);
    Page<Map<String, Object>> getWrongQuestions(Long userId, Long courseId, Integer isMastered, Integer page, Integer size);
    boolean retryWrongQuestion(Long wrongQuestionId, String answer);
    boolean markAsMastered(Long wrongQuestionId);
    boolean deleteWrongQuestion(Long wrongQuestionId);
}
