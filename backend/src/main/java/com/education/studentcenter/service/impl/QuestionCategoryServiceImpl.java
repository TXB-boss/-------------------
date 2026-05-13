package com.education.studentcenter.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.education.studentcenter.entity.QuestionCategory;
import com.education.studentcenter.mapper.QuestionCategoryMapper;
import com.education.studentcenter.service.QuestionCategoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class QuestionCategoryServiceImpl extends ServiceImpl<QuestionCategoryMapper, QuestionCategory> implements QuestionCategoryService {

    @Override
    public List<QuestionCategory> getAllCategories() {
        LambdaQueryWrapper<QuestionCategory> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(QuestionCategory::getIsDeleted, 0)
                .orderByAsc(QuestionCategory::getSortOrder);
        return this.list(wrapper);
    }

    @Override
    public Page<QuestionCategory> getCategoryPage(Integer page, Integer size) {
        Page<QuestionCategory> pageParam = new Page<>(page, size);
        LambdaQueryWrapper<QuestionCategory> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(QuestionCategory::getIsDeleted, 0)
                .orderByAsc(QuestionCategory::getSortOrder);
        return this.page(pageParam, wrapper);
    }

    @Override
    public boolean createCategory(QuestionCategory category) {
        return this.save(category);
    }

    @Override
    public boolean updateCategory(QuestionCategory category) {
        return this.updateById(category);
    }

    @Override
    public boolean deleteCategory(Long id) {
        return this.removeById(id);
    }
}
