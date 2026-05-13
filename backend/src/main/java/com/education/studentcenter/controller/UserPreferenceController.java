package com.education.studentcenter.controller;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.education.studentcenter.common.Result;
import com.education.studentcenter.entity.UserPreference;
import com.education.studentcenter.service.UserPreferenceService;
import com.education.studentcenter.util.UserContextUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/user-preferences")
@RequiredArgsConstructor
public class UserPreferenceController {

    private final UserPreferenceService userPreferenceService;

    @GetMapping
    public Result<Page<UserPreference>> getUserPreferences(
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size) {
        Long userId = UserContextUtil.getCurrentUserId();
        Page<UserPreference> preferences = userPreferenceService.getUserPreferences(userId, page, size);
        return Result.success(preferences);
    }

    @GetMapping("/type/{targetType}")
    public Result<List<UserPreference>> getPreferencesByType(@PathVariable String targetType) {
        Long userId = UserContextUtil.getCurrentUserId();
        List<UserPreference> preferences = userPreferenceService.getPreferencesByType(userId, targetType);
        return Result.success(preferences);
    }

    @PostMapping
    public Result<Void> addPreference(@RequestBody UserPreference preference) {
        Long userId = UserContextUtil.getCurrentUserId();
        preference.setUserId(userId);
        boolean success = userPreferenceService.addPreference(preference);
        return success ? Result.success() : Result.error("添加失败");
    }

    @DeleteMapping("/{id}")
    public Result<Void> removePreference(@PathVariable Long id) {
        boolean success = userPreferenceService.removePreference(id);
        return success ? Result.success() : Result.error("删除失败");
    }
}
