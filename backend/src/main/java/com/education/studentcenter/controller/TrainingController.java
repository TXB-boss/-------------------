package com.education.studentcenter.controller;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.education.studentcenter.common.Result;
import com.education.studentcenter.entity.*;
import com.education.studentcenter.service.TrainingService;
import com.education.studentcenter.util.UserContextUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/trainings")
@RequiredArgsConstructor
public class TrainingController {

    private final TrainingService trainingService;

    @GetMapping("/my")
    public Result<Page<Training>> getMyTrainings(
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size) {
        Long userId = UserContextUtil.getCurrentUserId();
        Page<Training> trainings = trainingService.getMyTrainings(userId, page, size);
        return Result.success(trainings);
    }

    @GetMapping("/{id}")
    public Result<Training> getTrainingDetail(@PathVariable Long id) {
        Training training = trainingService.getTrainingDetail(id);
        return training != null ? Result.success(training) : Result.error("实训不存在");
    }

    @PostMapping("/{trainingId}/teams")
    public Result<Team> createTeam(
            @PathVariable Long trainingId,
            @RequestBody Map<String, String> data) {
        Long userId = UserContextUtil.getCurrentUserId();
        String teamName = data.get("teamName");
        String description = data.get("description");
        Team team = trainingService.createTeam(trainingId, userId, teamName, description);
        return Result.success(team);
    }

    @GetMapping("/{trainingId}/my-team")
    public Result<Team> getMyTeam(@PathVariable Long trainingId) {
        Long userId = UserContextUtil.getCurrentUserId();
        Team team = trainingService.getMyTeam(trainingId, userId);
        return Result.success(team);
    }

    @GetMapping("/{trainingId}/teams")
    public Result<List<Team>> getTeamList(@PathVariable Long trainingId) {
        List<Team> teams = trainingService.getTeamList(trainingId);
        return Result.success(teams);
    }

    @PostMapping("/teams/{teamId}/join")
    public Result<String> joinTeam(@PathVariable Long teamId) {
        Long userId = UserContextUtil.getCurrentUserId();
        boolean success = trainingService.joinTeam(teamId, userId);
        return success ? Result.success("加入成功") : Result.error("加入失败");
    }

    @GetMapping("/teams/{teamId}/members")
    public Result<List<TeamMember>> getTeamMembers(@PathVariable Long teamId) {
        List<TeamMember> members = trainingService.getTeamMembers(teamId);
        return Result.success(members);
    }

    @PostMapping("/{trainingId}/teams/{teamId}/documents")
    public Result<TrainingDocument> uploadDocument(
            @PathVariable Long trainingId,
            @PathVariable Long teamId,
            @RequestBody Map<String, Object> data) {
        Long userId = UserContextUtil.getCurrentUserId();
        String type = (String) data.get("type");
        String name = (String) data.get("name");
        String fileUrl = (String) data.get("fileUrl");
        Long fileSize = data.get("fileSize") != null ? Long.valueOf(data.get("fileSize").toString()) : 0L;
        String description = (String) data.get("description");
        TrainingDocument doc = trainingService.uploadDocument(teamId, trainingId, userId, type, name, fileUrl, fileSize, description);
        return Result.success(doc);
    }

    @GetMapping("/{trainingId}/teams/{teamId}/documents")
    public Result<List<TrainingDocument>> getTeamDocuments(
            @PathVariable Long trainingId,
            @PathVariable Long teamId) {
        List<TrainingDocument> docs = trainingService.getTeamDocuments(teamId, trainingId);
        return Result.success(docs);
    }

    @PostMapping("/{trainingId}/teams/{teamId}/progress")
    public Result<TrainingProgress> updateProgress(
            @PathVariable Long trainingId,
            @PathVariable Long teamId,
            @RequestBody Map<String, Object> data) {
        Long userId = UserContextUtil.getCurrentUserId();
        String stage = (String) data.get("stage");
        String description = (String) data.get("description");
        Integer progressPercent = data.get("progressPercent") != null ? Integer.valueOf(data.get("progressPercent").toString()) : 0;
        TrainingProgress progress = trainingService.updateProgress(teamId, trainingId, userId, stage, description, progressPercent);
        return Result.success(progress);
    }

    @GetMapping("/{trainingId}/teams/{teamId}/progress")
    public Result<List<TrainingProgress>> getTeamProgress(
            @PathVariable Long trainingId,
            @PathVariable Long teamId) {
        List<TrainingProgress> progress = trainingService.getTeamProgress(teamId, trainingId);
        return Result.success(progress);
    }

    @PostMapping("/{trainingId}/teams/{teamId}/submissions")
    public Result<TrainingSubmission> submitReport(
            @PathVariable Long trainingId,
            @PathVariable Long teamId,
            @RequestBody Map<String, String> data) {
        Long userId = UserContextUtil.getCurrentUserId();
        String reportUrl = data.get("reportUrl");
        String reportContent = data.get("reportContent");
        String demoUrl = data.get("demoUrl");
        TrainingSubmission submission = trainingService.submitReport(teamId, trainingId, userId, reportUrl, reportContent, demoUrl);
        return Result.success(submission);
    }

    @GetMapping("/{trainingId}/teams/{teamId}/submissions")
    public Result<TrainingSubmission> getMySubmission(
            @PathVariable Long trainingId,
            @PathVariable Long teamId) {
        TrainingSubmission submission = trainingService.getMySubmission(teamId, trainingId);
        return Result.success(submission);
    }
}
