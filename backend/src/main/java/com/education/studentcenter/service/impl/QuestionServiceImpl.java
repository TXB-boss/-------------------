package com.education.studentcenter.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.education.studentcenter.entity.Answer;
import com.education.studentcenter.entity.Question;
import com.education.studentcenter.mapper.AnswerMapper;
import com.education.studentcenter.mapper.QuestionMapper;
import com.education.studentcenter.service.QuestionService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class QuestionServiceImpl extends ServiceImpl<QuestionMapper, Question> implements QuestionService {

    private final AnswerMapper answerMapper;

    @Override
    public Page<Question> getQuestionsByCourse(Long courseId, Integer page, Integer size) {
        Page<Question> pageParam = new Page<>(page, size);
        LambdaQueryWrapper<Question> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Question::getCourseId, courseId)
                .eq(Question::getDeleted, 0)
                .orderByDesc(Question::getCreateTime);
        return this.page(pageParam, wrapper);
    }

    @Override
    public Page<Question> getMyQuestions(Long userId, Integer page, Integer size) {
        Page<Question> pageParam = new Page<>(page, size);
        LambdaQueryWrapper<Question> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Question::getUserId, userId)
                .eq(Question::getDeleted, 0)
                .orderByDesc(Question::getCreateTime);
        return this.page(pageParam, wrapper);
    }

    @Override
    public Question getQuestionDetail(Long id) {
        Question question = this.getById(id);
        if (question != null) {
            question.setViewCount(question.getViewCount() == null ? 1 : question.getViewCount() + 1);
            this.updateById(question);
        }
        return question;
    }

    @Override
    public boolean askQuestion(Question question) {
        question.setStatus(0);
        return this.save(question);
    }

    @Override
    @Transactional
    public boolean answerQuestion(Answer answer) {
        boolean success = answerMapper.insert(answer) > 0;
        if (success) {
            Question question = this.getById(answer.getQuestionId());
            if (question != null) {
                question.setStatus(1);
                this.updateById(question);
            }
        }
        return success;
    }

    @Override
    @Transactional
    public boolean acceptAnswer(Long questionId, Long answerId) {
        Answer answer = answerMapper.selectById(answerId);
        if (answer != null) {
            answer.setIsAccepted(1);
            answerMapper.updateById(answer);
            Question question = this.getById(questionId);
            if (question != null) {
                question.setStatus(2);
                this.updateById(question);
            }
            return true;
        }
        return false;
    }
}
