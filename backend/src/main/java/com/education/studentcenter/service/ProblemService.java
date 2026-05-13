package com.education.studentcenter.service;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.education.studentcenter.entity.Problem;

public interface ProblemService extends IService<Problem> {
    Page<Problem> getMyProblems(Long userId, Integer page, Integer size, Integer status, Long categoryId);
    Page<Problem> searchProblems(String keyword, Long categoryId, Integer status, Integer page, Integer size);
    boolean createProblem(Problem problem);
    boolean updateProblem(Problem problem);
    boolean deleteProblem(Long id);
    boolean updateProblemStatus(Long id, Integer status);
}

