package com.education.studentcenter.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.conditions.update.LambdaUpdateWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.education.studentcenter.entity.Problem;
import com.education.studentcenter.mapper.ProblemMapper;
import com.education.studentcenter.service.ProblemService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class ProblemServiceImpl extends ServiceImpl<ProblemMapper, Problem> implements ProblemService {

    @Override
    public Page<Problem> getMyProblems(Long userId, Integer page, Integer size, Integer status, Long categoryId) {
        Page<Problem> pageParam = new Page<>(page, size);
        LambdaQueryWrapper<Problem> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Problem::getUserId, userId)
                .eq(Problem::getDeleted, 0);
        if (status != null) {
            wrapper.eq(Problem::getStatus, status);
        }
        if (categoryId != null) {
            wrapper.eq(Problem::getCategoryId, categoryId);
        }
        wrapper.orderByDesc(Problem::getCreateTime);
        return this.page(pageParam, wrapper);
    }

    @Override
    public Page<Problem> searchProblems(String keyword, Long categoryId, Integer status, Integer page, Integer size) {
        Page<Problem> pageParam = new Page<>(page, size);
        LambdaQueryWrapper<Problem> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Problem::getDeleted, 0);
        if (keyword != null && !keyword.isEmpty()) {
            wrapper.and(w -> w.like(Problem::getTitle, keyword).or().like(Problem::getDescription, keyword));
        }
        if (categoryId != null) {
            wrapper.eq(Problem::getCategoryId, categoryId);
        }
        if (status != null) {
            wrapper.eq(Problem::getStatus, status);
        }
        wrapper.orderByDesc(Problem::getCreateTime);
        return this.page(pageParam, wrapper);
    }

    @Override
    public boolean createProblem(Problem problem) {
        problem.setStatus(0);
        if (problem.getPriority() == null) {
            problem.setPriority(1);
        }
        return this.save(problem);
    }

    @Override
    public boolean updateProblem(Problem problem) {
        return this.updateById(problem);
    }

    @Override
    public boolean deleteProblem(Long id) {
        return this.removeById(id);
    }

    @Override
    public boolean updateProblemStatus(Long id, Integer status) {
        LambdaUpdateWrapper<Problem> wrapper = new LambdaUpdateWrapper<>();
        wrapper.eq(Problem::getId, id).set(Problem::getStatus, status);
        return this.update(wrapper);
    }
}
