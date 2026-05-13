package com.education.studentcenter.service;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.education.studentcenter.entity.Answer;
import com.education.studentcenter.entity.Question;

public interface QuestionService extends IService<Question> {
    Page<Question> getQuestionsByCourse(Long courseId, Integer page, Integer size);
    Page<Question> getMyQuestions(Long userId, Integer page, Integer size);
    Question getQuestionDetail(Long id);
    boolean askQuestion(Question question);
    boolean answerQuestion(Answer answer);
    boolean acceptAnswer(Long questionId, Long answerId);
}
