package com.education.studentcenter.controller;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.education.studentcenter.common.Result;
import com.education.studentcenter.entity.Answer;
import com.education.studentcenter.entity.Question;
import com.education.studentcenter.service.QuestionService;
import com.education.studentcenter.util.UserContextUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/questions")
@RequiredArgsConstructor
public class QuestionController {

    private final QuestionService questionService;

    @GetMapping("/course/{courseId}")
    public Result<Page<Question>> getQuestionsByCourse(
            @PathVariable Long courseId,
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size) {
        Page<Question> questions = questionService.getQuestionsByCourse(courseId, page, size);
        return Result.success(questions);
    }

    @GetMapping("/my")
    public Result<Page<Question>> getMyQuestions(
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size) {
        Long userId = UserContextUtil.getCurrentUserId();
        Page<Question> questions = questionService.getMyQuestions(userId, page, size);
        return Result.success(questions);
    }

    @GetMapping("/{id}")
    public Result<Question> getQuestionDetail(@PathVariable Long id) {
        Question question = questionService.getQuestionDetail(id);
        return question != null ? Result.success(question) : Result.error("问题不存在");
    }

    @PostMapping
    public Result<String> askQuestion(@RequestBody Question question) {
        Long userId = UserContextUtil.getCurrentUserId();
        question.setUserId(userId);
        boolean success = questionService.askQuestion(question);
        return success ? Result.success("提问成功") : Result.error("提问失败");
    }

    @PostMapping("/answer")
    public Result<String> answerQuestion(@RequestBody Answer answer) {
        Long userId = UserContextUtil.getCurrentUserId();
        answer.setUserId(userId);
        boolean success = questionService.answerQuestion(answer);
        return success ? Result.success("回答成功") : Result.error("回答失败");
    }

    @PutMapping("/{questionId}/accept/{answerId}")
    public Result<String> acceptAnswer(
            @PathVariable Long questionId,
            @PathVariable Long answerId) {
        boolean success = questionService.acceptAnswer(questionId, answerId);
        return success ? Result.success("采纳成功") : Result.error("采纳失败");
    }
}
