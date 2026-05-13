package com.education.studentcenter.controller;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.education.studentcenter.common.Result;
import com.education.studentcenter.entity.LearningWarning;
import com.education.studentcenter.service.LearningWarningService;
import com.education.studentcenter.util.UserContextUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/learning-warnings")
@RequiredArgsConstructor
public class LearningWarningController {

    private final LearningWarningService learningWarningService;

    @GetMapping
    public Result<Page<LearningWarning>> getWarningList(
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size) {
        Long userId = UserContextUtil.getCurrentUserId();
        Page<LearningWarning> warnings = learningWarningService.getWarningList(userId, page, size);
        return Result.success(warnings);
    }

    @PostMapping("/{id}/handle")
    public Result<Void> handleWarning(@PathVariable Long id) {
        boolean success = learningWarningService.handleWarning(id);
        return success ? Result.success() : Result.error("处理失败");
    }
}
