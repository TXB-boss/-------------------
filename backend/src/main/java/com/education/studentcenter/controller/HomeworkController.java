package com.education.studentcenter.controller;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.education.studentcenter.common.Result;
import com.education.studentcenter.entity.HomeworkQuestion;
import com.education.studentcenter.entity.SubmissionRecord;
import com.education.studentcenter.service.HomeworkService;
import com.education.studentcenter.util.UserContextUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/homework")
@RequiredArgsConstructor
public class HomeworkController {
    private final HomeworkService homeworkService;

    @GetMapping("/my")
    public Result<Page<Map<String, Object>>> getMyHomeworks(
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size,
            @RequestParam(required = false) Integer courseId,
            @RequestParam(required = false) Integer status) {
        Long userId = UserContextUtil.getCurrentUserId();
        Page<Map<String, Object>> result = homeworkService.getMyHomeworks(userId, courseId, status, page, size);
        return Result.success(result);
    }

    @GetMapping("/{id}")
    public Result<Map<String, Object>> getHomeworkDetail(@PathVariable Long id) {
        Long userId = UserContextUtil.getCurrentUserId();
        Map<String, Object> result = homeworkService.getHomeworkDetail(id, userId);
        return Result.success(result);
    }

    @GetMapping("/{id}/questions")
    public Result<List<HomeworkQuestion>> getQuestions(@PathVariable Long id) {
        List<HomeworkQuestion> result = homeworkService.getQuestions(id);
        return Result.success(result);
    }

    @GetMapping("/{id}/submission")
    public Result<SubmissionRecord> getSubmission(@PathVariable Long id) {
        Long userId = UserContextUtil.getCurrentUserId();
        SubmissionRecord result = homeworkService.getSubmission(id, userId);
        return Result.success(result);
    }

    @PostMapping("/{id}/draft")
    public Result<String> saveDraft(@PathVariable Long id, @RequestBody List<Map<String, Object>> answers) {
        Long userId = UserContextUtil.getCurrentUserId();
        boolean success = homeworkService.saveDraft(id, userId, answers);
        return success ? Result.success("保存成功") : Result.error("保存失败");
    }

    @PostMapping("/{id}/submit")
    public Result<String> submitHomework(@PathVariable Long id, @RequestBody List<Map<String, Object>> answers) {
        Long userId = UserContextUtil.getCurrentUserId();
        boolean success = homeworkService.submitHomework(id, userId, answers);
        return success ? Result.success("提交成功") : Result.error("提交失败");
    }

    @GetMapping("/submission/{submissionId}/result")
    public Result<Map<String, Object>> getGradedResult(@PathVariable Long submissionId) {
        Map<String, Object> result = homeworkService.getGradedResult(submissionId);
        return Result.success(result);
    }

    @GetMapping("/wrong-questions")
    public Result<Page<Map<String, Object>>> getWrongQuestions(
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size,
            @RequestParam(required = false) Long courseId,
            @RequestParam(required = false) Integer isMastered) {
        Long userId = UserContextUtil.getCurrentUserId();
        Page<Map<String, Object>> result = homeworkService.getWrongQuestions(userId, courseId, isMastered, page, size);
        return Result.success(result);
    }

    @PostMapping("/wrong-questions/{id}/retry")
    public Result<String> retryWrongQuestion(@PathVariable Long id, @RequestBody Map<String, String> data) {
        String answer = data.get("answer");
        boolean success = homeworkService.retryWrongQuestion(id, answer);
        return success ? Result.success("重试成功") : Result.error("重试失败");
    }

    @PostMapping("/wrong-questions/{id}/mastered")
    public Result<String> markAsMastered(@PathVariable Long id) {
        boolean success = homeworkService.markAsMastered(id);
        return success ? Result.success("标记成功") : Result.error("标记失败");
    }

    @DeleteMapping("/wrong-questions/{id}")
    public Result<String> deleteWrongQuestion(@PathVariable Long id) {
        boolean success = homeworkService.deleteWrongQuestion(id);
        return success ? Result.success("删除成功") : Result.error("删除失败");
    }
}
