package com.education.studentcenter.controller;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.education.studentcenter.common.Result;
import com.education.studentcenter.entity.Course;
import com.education.studentcenter.service.CourseService;
import com.education.studentcenter.util.UserContextUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/courses")
@RequiredArgsConstructor
public class CourseController {
    private final CourseService courseService;

    @GetMapping("/my")
    public Result<Page<Map<String, Object>>> getMyCourses(
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "12") Integer size,
            @RequestParam(required = false) Integer status) {
        Long userId = UserContextUtil.getCurrentUserId();
        Page<Map<String, Object>> result = courseService.getMyCourses(userId, status, page, size);
        return Result.success(result);
    }

    @GetMapping("/{id}")
    public Result<Course> getCourseDetail(@PathVariable Long id) {
        Course course = courseService.getCourseDetail(id);
        return Result.success(course);
    }

    @PostMapping("/{id}/favorite")
    public Result<String> toggleFavorite(@PathVariable Long id, @RequestParam Boolean isFavorite) {
        Long userId = UserContextUtil.getCurrentUserId();
        boolean success = courseService.toggleFavorite(id, userId, isFavorite);
        return success ? Result.success("操作成功") : Result.error("操作失败");
    }
}
