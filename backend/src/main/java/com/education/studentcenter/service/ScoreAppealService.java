package com.education.studentcenter.service;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.education.studentcenter.entity.ScoreAppeal;

public interface ScoreAppealService extends IService<ScoreAppeal> {
    boolean submitAppeal(ScoreAppeal appeal);
    Page<ScoreAppeal> getMyAppeals(Long userId, Integer page, Integer size);
    boolean cancelAppeal(Long appealId, Long userId);
}
