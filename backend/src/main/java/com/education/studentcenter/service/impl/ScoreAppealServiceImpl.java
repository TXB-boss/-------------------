package com.education.studentcenter.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.education.studentcenter.entity.ScoreAppeal;
import com.education.studentcenter.mapper.ScoreAppealMapper;
import com.education.studentcenter.service.ScoreAppealService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class ScoreAppealServiceImpl extends ServiceImpl<ScoreAppealMapper, ScoreAppeal> implements ScoreAppealService {

    @Override
    public boolean submitAppeal(ScoreAppeal appeal) {
        appeal.setStatus(0);
        return this.save(appeal);
    }

    @Override
    public Page<ScoreAppeal> getMyAppeals(Long userId, Integer page, Integer size) {
        LambdaQueryWrapper<ScoreAppeal> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ScoreAppeal::getUserId, userId)
               .orderByDesc(ScoreAppeal::getCreateTime);
        return this.page(new Page<>(page, size), wrapper);
    }

    @Override
    public boolean cancelAppeal(Long appealId, Long userId) {
        ScoreAppeal appeal = this.getById(appealId);
        if (appeal == null || !appeal.getUserId().equals(userId)) {
            return false;
        }
        // 只有待处理(0)或处理中(1)的申诉可以撤销
        if (appeal.getStatus() != 0 && appeal.getStatus() != 1) {
            return false;
        }
        return this.removeById(appealId);
    }
}
