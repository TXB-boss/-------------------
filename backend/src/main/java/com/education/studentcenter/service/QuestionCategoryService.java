package com.education.studentcenter.service;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.education.studentcenter.entity.QuestionCategory;

import java.util.List;

public interface QuestionCategoryService extends IService<QuestionCategory> {
    List<QuestionCategory> getAllCategories();
    Page<QuestionCategory> getCategoryPage(Integer page, Integer size);
    boolean createCategory(QuestionCategory category);
    boolean updateCategory(QuestionCategory category);
    boolean deleteCategory(Long id);
}
