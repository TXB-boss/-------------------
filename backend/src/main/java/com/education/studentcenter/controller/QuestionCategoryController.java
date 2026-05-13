package com.education.studentcenter.controller;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.education.studentcenter.common.Result;
import com.education.studentcenter.entity.QuestionCategory;
import com.education.studentcenter.service.QuestionCategoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/question-categories")
@RequiredArgsConstructor
public class QuestionCategoryController {

    private final QuestionCategoryService questionCategoryService;

    @GetMapping("/all")
    public Result<List<QuestionCategory>> getAllCategories() {
        List<QuestionCategory> categories = questionCategoryService.getAllCategories();
        return Result.success(categories);
    }

    @GetMapping("/page")
    public Result<Page<QuestionCategory>> getCategoryPage(
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size) {
        Page<QuestionCategory> categories = questionCategoryService.getCategoryPage(page, size);
        return Result.success(categories);
    }

    @GetMapping("/{id}")
    public Result<QuestionCategory> getCategoryById(@PathVariable Long id) {
        QuestionCategory category = questionCategoryService.getById(id);
        return category != null ? Result.success(category) : Result.error("分类不存在");
    }

    @PostMapping
    public Result<String> createCategory(@RequestBody QuestionCategory category) {
        boolean success = questionCategoryService.createCategory(category);
        return success ? Result.success("创建成功") : Result.error("创建失败");
    }

    @PutMapping
    public Result<String> updateCategory(@RequestBody QuestionCategory category) {
        boolean success = questionCategoryService.updateCategory(category);
        return success ? Result.success("更新成功") : Result.error("更新失败");
    }

    @DeleteMapping("/{id}")
    public Result<String> deleteCategory(@PathVariable Long id) {
        boolean success = questionCategoryService.deleteCategory(id);
        return success ? Result.success("删除成功") : Result.error("删除失败");
    }
}
