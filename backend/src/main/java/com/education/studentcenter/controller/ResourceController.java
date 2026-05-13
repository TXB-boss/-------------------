package com.education.studentcenter.controller;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.education.studentcenter.common.Result;
import com.education.studentcenter.dto.ResourceFavoriteVO;
import com.education.studentcenter.dto.ResourceHistoryVO;
import com.education.studentcenter.entity.KnowledgePoint;
import com.education.studentcenter.entity.Resource;
import com.education.studentcenter.entity.ResourceCategory;
import com.education.studentcenter.entity.Section;
import com.education.studentcenter.service.LearningProgressService;
import com.education.studentcenter.service.LearningRecordService;
import com.education.studentcenter.service.ResourceService;
import com.education.studentcenter.service.SectionService;
import com.education.studentcenter.util.UserContextUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.HashMap;

@RestController
@RequestMapping("/resources")
@RequiredArgsConstructor
public class ResourceController {
    private final SectionService sectionService;
    private final LearningProgressService learningProgressService;
    private final LearningRecordService learningRecordService;
    private final ResourceService resourceService;

    @GetMapping("/{id}")
    public Result<Section> getResource(@PathVariable Long id) {
        Section section = sectionService.getById(id);
        if (section == null) {
            return Result.error("资源不存在");
        }
        return Result.success(section);
    }

    @PutMapping("/{id}/progress")
    public Result<String> updateProgress(
            @PathVariable Long id,
            @RequestParam Integer position,
            @RequestParam(required = false) Integer duration) {
        Long userId = UserContextUtil.getCurrentUserId();
        boolean success = learningProgressService.updateProgress(id, userId, position, duration);
        if (success && duration != null) {
            Section section = sectionService.getById(id);
            if (section != null) {
                learningRecordService.addRecord(userId, section.getCourseId(), id, "progress", duration, null);
            }
        }
        return success ? Result.success("进度更新成功") : Result.error("进度更新失败");
    }

    @GetMapping("/list")
    public Result<Page<Resource>> getResourceList(
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size,
            @RequestParam(required = false) String type,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) Long courseId) {
        Page<Resource> resources = resourceService.getResourceList(page, size, type, categoryId, courseId);
        return Result.success(resources);
    }

    @GetMapping("/detail/{id}")
    public Result<Resource> getResourceDetail(@PathVariable Long id) {
        Resource resource = resourceService.getResourceDetail(id);
        if (resource == null) {
            return Result.error("资源不存在");
        }
        return Result.success(resource);
    }

    @GetMapping("/search")
    public Result<Page<Resource>> searchResources(
            @RequestParam String keyword,
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size) {
        Page<Resource> resources = resourceService.searchResources(keyword, page, size);
        return Result.success(resources);
    }

    @GetMapping("/knowledge-points/tree")
    public Result<List<KnowledgePoint>> getKnowledgePointTree() {
        List<KnowledgePoint> tree = resourceService.getKnowledgePointTree();
        return Result.success(tree);
    }

    @GetMapping("/categories/tree")
    public Result<List<ResourceCategory>> getCategoryTree() {
        List<ResourceCategory> tree = resourceService.getCategoryTree();
        return Result.success(tree);
    }

    @PostMapping("/{id}/favorite")
    public Result<String> addFavorite(@PathVariable Long id) {
        Long userId = UserContextUtil.getCurrentUserId();
        boolean success = resourceService.addFavorite(userId, id);
        return success ? Result.success("收藏成功") : Result.error("收藏失败");
    }

    @DeleteMapping("/{id}/favorite")
    public Result<String> removeFavorite(@PathVariable Long id) {
        Long userId = UserContextUtil.getCurrentUserId();
        boolean success = resourceService.removeFavorite(userId, id);
        return success ? Result.success("取消收藏成功") : Result.error("取消收藏失败");
    }

    @GetMapping("/{id}/favorite/check")
    public Result<Boolean> checkFavorite(@PathVariable Long id) {
        Long userId = UserContextUtil.getCurrentUserId();
        boolean isFavorite = resourceService.isFavorite(userId, id);
        return Result.success(isFavorite);
    }

    @GetMapping("/favorites")
    public Result<Page<ResourceFavoriteVO>> getFavorites(
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size) {
        Long userId = UserContextUtil.getCurrentUserId();
        Page<ResourceFavoriteVO> favorites = resourceService.getFavorites(userId, page, size);
        return Result.success(favorites);
    }

    @PostMapping("/{id}/history")
    public Result<String> addHistory(
            @PathVariable Long id,
            @RequestParam(required = false) Integer viewDuration,
            @RequestParam(required = false) Integer lastPosition) {
        Long userId = UserContextUtil.getCurrentUserId();
        boolean success = resourceService.addHistory(userId, id, viewDuration, lastPosition);
        return success ? Result.success("记录成功") : Result.error("记录失败");
    }

    @GetMapping("/history")
    public Result<Page<ResourceHistoryVO>> getHistory(
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size) {
        Long userId = UserContextUtil.getCurrentUserId();
        Page<ResourceHistoryVO> history = resourceService.getHistory(userId, page, size);
        return Result.success(history);
    }

    @DeleteMapping("/history")
    public Result<String> clearHistory() {
        Long userId = UserContextUtil.getCurrentUserId();
        boolean success = resourceService.clearHistory(userId);
        return success ? Result.success("清空成功") : Result.error("清空失败");
    }
}
