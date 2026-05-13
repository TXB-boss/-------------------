package com.education.studentcenter.controller;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.education.studentcenter.common.Result;
import com.education.studentcenter.dto.ExperimentVO;
import com.education.studentcenter.entity.ExperimentTask;
import com.education.studentcenter.service.ExperimentService;
import com.education.studentcenter.util.UserContextUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/experiments")
@RequiredArgsConstructor
public class ExperimentController {

    private final ExperimentService experimentService;

    @GetMapping("/my")
    public Result<Page<ExperimentVO>> getMyExperiments(
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size) {
        Long userId = UserContextUtil.getCurrentUserId();
        Page<ExperimentVO> experiments = experimentService.getMyExperiments(userId, page, size);
        return Result.success(experiments);
    }

    @GetMapping("/{id}")
    public Result<ExperimentVO> getExperimentDetail(@PathVariable Long id) {
        Long userId = UserContextUtil.getCurrentUserId();
        ExperimentVO experiment = experimentService.getExperimentDetail(id, userId);
        return experiment != null ? Result.success(experiment) : Result.error("实验不存在");
    }

    @GetMapping("/{id}/task")
    public Result<ExperimentTask> getExperimentTask(@PathVariable Long id) {
        Long userId = UserContextUtil.getCurrentUserId();
        ExperimentTask task = experimentService.getTaskByExperimentId(id, userId);
        return task != null ? Result.success(task) : Result.error("任务不存在");
    }

    @PostMapping("/{id}/start")
    public Result<String> startExperiment(@PathVariable Long id) {
        Long userId = UserContextUtil.getCurrentUserId();
        boolean success = experimentService.startExperiment(id, userId);
        return success ? Result.success("开始实验成功") : Result.error("开始实验失败");
    }

    @PostMapping("/tasks/{taskId}/submit")
    public Result<String> submitReport(
            @PathVariable Long taskId,
            @RequestBody(required = false) Map<String, String> data) {
        Long userId = UserContextUtil.getCurrentUserId();
        String reportUrl = data != null ? data.get("reportUrl") : null;
        String reportContent = data != null ? data.get("reportContent") : null;
        boolean success = experimentService.submitReport(taskId, userId, reportUrl, reportContent);
        return success ? Result.success("提交成功") : Result.error("提交失败");
    }

    @GetMapping("/tasks/my")
    public Result<Page<ExperimentTask>> getMyExperimentTasks(
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size) {
        Long userId = UserContextUtil.getCurrentUserId();
        Page<ExperimentTask> tasks = experimentService.getMyExperimentTasks(userId, page, size);
        return Result.success(tasks);
    }

    @GetMapping("/tasks/{taskId}")
    public Result<ExperimentTask> getTaskDetail(@PathVariable Long taskId) {
        Long userId = UserContextUtil.getCurrentUserId();
        ExperimentTask task = experimentService.getTaskDetail(taskId, userId);
        return task != null ? Result.success(task) : Result.error("任务不存在");
    }
}
