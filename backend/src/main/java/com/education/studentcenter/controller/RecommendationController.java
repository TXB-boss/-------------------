package com.education.studentcenter.controller;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.education.studentcenter.common.Result;
import com.education.studentcenter.entity.Recommendation;
import com.education.studentcenter.service.RecommendationService;
import com.education.studentcenter.util.UserContextUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/recommendations")
@RequiredArgsConstructor
public class RecommendationController {

    private final RecommendationService recommendationService;

    @GetMapping("")
    public Result<Page<Recommendation>> getRecommendations(
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size) {
        Long userId = UserContextUtil.getCurrentUserId();
        Page<Recommendation> recommendations = recommendationService.getRecommendations(userId, page, size);
        return Result.success(recommendations);
    }

    @GetMapping("/type/{type}")
    public Result<Page<Recommendation>> getRecommendationsByType(
            @PathVariable String type,
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size) {
        Long userId = UserContextUtil.getCurrentUserId();
        Page<Recommendation> recommendations = recommendationService.getRecommendationsByType(userId, type, page, size);
        return Result.success(recommendations);
    }

    @PutMapping("/{id}/status")
    public Result<Void> updateRecommendationStatus(
            @PathVariable Long id,
            @RequestParam Integer status) {
        boolean success = recommendationService.updateRecommendationStatus(id, status);
        return success ? Result.success() : Result.error("更新失败");
    }

    @GetMapping("/courses")
    public Result<List<Map<String, Object>>> getRecommendedCourses() {
        Long userId = UserContextUtil.getCurrentUserId();
        List<Map<String, Object>> courses = recommendationService.getRecommendedCourses(userId);
        return Result.success(courses);
    }

    @GetMapping("/resources")
    public Result<List<Map<String, Object>>> getRecommendedResources() {
        Long userId = UserContextUtil.getCurrentUserId();
        List<Map<String, Object>> resources = recommendationService.getRecommendedResources(userId);
        return Result.success(resources);
    }

    @GetMapping("/warnings")
    public Result<List<String>> getLearningWarnings() {
        Long userId = UserContextUtil.getCurrentUserId();
        List<String> warnings = recommendationService.getLearningWarnings(userId);
        return Result.success(warnings);
    }
}

