package com.education.studentcenter.controller;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.education.studentcenter.common.Result;
import com.education.studentcenter.entity.ExamQuestion;
import com.education.studentcenter.service.ExamService;
import com.education.studentcenter.util.UserContextUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import jakarta.servlet.http.HttpServletRequest;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/exams")
@RequiredArgsConstructor
public class ExamController {
    private final ExamService examService;
    
    // 从请求头获取用户ID的辅助方法
    private Long getUserIdFromRequest(HttpServletRequest request) {
        String userIdStr = request.getHeader("userId");
        if (userIdStr != null && !userIdStr.isEmpty()) {
            try {
                return Long.valueOf(userIdStr);
            } catch (NumberFormatException e) {
                // 忽略，返回默认值
            }
        }
        return 1L; // 默认用户ID
    }

    @GetMapping("/my")
    public Result<Page<Map<String, Object>>> getMyExams(
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size,
            @RequestParam(required = false) Integer courseId,
            @RequestParam(required = false) Integer status,
            HttpServletRequest request) {
        Long userId = getUserIdFromRequest(request);
        Page<Map<String, Object>> result = examService.getMyExams(userId, courseId, status, page, size);
        return Result.success(result);
    }

    @GetMapping("/{id}")
    public Result<Map<String, Object>> getExamDetail(@PathVariable Long id, HttpServletRequest request) {
        Long userId = getUserIdFromRequest(request);
        Map<String, Object> result = examService.getExamDetail(id, userId);
        return Result.success(result);
    }

    @GetMapping("/{id}/questions")
    public Result<List<ExamQuestion>> getQuestions(@PathVariable Long id) {
        List<ExamQuestion> result = examService.getQuestions(id);
        return Result.success(result);
    }

    @PostMapping("/{id}/enter")
    public Result<Map<String, Object>> enterExam(@PathVariable Long id, HttpServletRequest request) {
        Long userId = getUserIdFromRequest(request);
        String ipAddress = request.getRemoteAddr();
        String userAgent = request.getHeader("User-Agent");
        Map<String, Object> result = examService.enterExam(id, userId, ipAddress, userAgent);
        if ((Boolean) result.get("success")) {
            return Result.success(result);
        } else {
            return Result.error(result.get("message").toString());
        }
    }

    @PostMapping("/answer/save")
    public Result<String> saveAnswer(@RequestBody Map<String, Object> data) {
        try {
            Long recordId = Long.valueOf(data.get("recordId").toString());
            Long questionId = Long.valueOf(data.get("questionId").toString());
            Object answerObj = data.get("answer");
            String answer = null;
            
            if (answerObj != null) {
                if (answerObj instanceof String) {
                    answer = (String) answerObj;
                } else if (answerObj instanceof java.util.List) {
                    // 处理数组类型的答案（多选题）
                    java.util.List<?> list = (java.util.List<?>) answerObj;
                    answer = String.join(",", list.stream().map(String::valueOf).toArray(String[]::new));
                } else {
                    answer = answerObj.toString();
                }
            }
            
            Boolean isMarked = data.get("isMarked") != null ? (Boolean) data.get("isMarked") : null;
            boolean success = examService.saveAnswer(recordId, questionId, answer, isMarked);
            return success ? Result.success("保存成功") : Result.error("保存失败");
        } catch (Exception e) {
            e.printStackTrace();
            return Result.error("保存失败: " + e.getMessage());
        }
    }

    @PostMapping("/{recordId}/submit")
    public Result<String> submitExam(@PathVariable Long recordId, HttpServletRequest request) {
        String ipAddress = request.getRemoteAddr();
        String userAgent = request.getHeader("User-Agent");
        boolean success = examService.submitExam(recordId, ipAddress, userAgent);
        return success ? Result.success("提交成功") : Result.error("提交失败");
    }

    @GetMapping("/{id}/result")
    public Result<Map<String, Object>> getExamResult(@PathVariable Long id, HttpServletRequest request) {
        Long userId = getUserIdFromRequest(request);
        Map<String, Object> result = examService.getExamResult(id, userId);
        return Result.success(result);
    }

    @PostMapping("/action/log")
    public Result<String> logAction(@RequestBody Map<String, Object> data, HttpServletRequest request) {
        Long recordId = Long.valueOf(data.get("recordId").toString());
        String actionType = data.get("actionType").toString();
        String details = data.get("details") != null ? data.get("details").toString() : null;
        String ipAddress = request.getRemoteAddr();
        String userAgent = request.getHeader("User-Agent");
        boolean success = examService.logAction(recordId, actionType, details, ipAddress, userAgent);
        return success ? Result.success("记录成功") : Result.error("记录失败");
    }
}
