package com.education.studentcenter.controller;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.education.studentcenter.common.Result;
import com.education.studentcenter.entity.Problem;
import com.education.studentcenter.service.ProblemService;
import com.education.studentcenter.util.UserContextUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/problems")
@RequiredArgsConstructor
public class ProblemController {

    private final ProblemService problemService;

    @GetMapping("/my")
    public Result<Page<Problem>> getMyProblems(
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size,
            @RequestParam(required = false) Integer status,
            @RequestParam(required = false) Long categoryId) {
        Long userId = UserContextUtil.getCurrentUserId();
        Page<Problem> problems = problemService.getMyProblems(userId, page, size, status, categoryId);
        return Result.success(problems);
    }

    @GetMapping("/search")
    public Result<Page<Problem>> searchProblems(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) Integer status,
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size) {
        Page<Problem> problems = problemService.searchProblems(keyword, categoryId, status, page, size);
        return Result.success(problems);
    }

    @PostMapping
    public Result<String> createProblem(@RequestBody Problem problem) {
        Long userId = UserContextUtil.getCurrentUserId();
        problem.setUserId(userId);
        boolean success = problemService.createProblem(problem);
        return success ? Result.success("提交成功") : Result.error("提交失败");
    }

    @GetMapping("/{id}")
    public Result<Problem> getProblemDetail(@PathVariable Long id) {
        Problem problem = problemService.getById(id);
        return problem != null ? Result.success(problem) : Result.error("问题不存在");
    }

    @PutMapping("/{id}")
    public Result<String> updateProblem(@PathVariable Long id, @RequestBody Problem problem) {
        problem.setId(id);
        boolean success = problemService.updateProblem(problem);
        return success ? Result.success("更新成功") : Result.error("更新失败");
    }

    @DeleteMapping("/{id}")
    public Result<String> deleteProblem(@PathVariable Long id) {
        boolean success = problemService.deleteProblem(id);
        return success ? Result.success("删除成功") : Result.error("删除失败");
    }

    @PutMapping("/{id}/status")
    public Result<String> updateProblemStatus(
            @PathVariable Long id,
            @RequestParam Integer status) {
        boolean success = problemService.updateProblemStatus(id, status);
        return success ? Result.success("状态更新成功") : Result.error("状态更新失败");
    }
}
