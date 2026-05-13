package com.education.studentcenter.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.education.studentcenter.entity.LearningWarning;
import com.education.studentcenter.mapper.LearningWarningMapper;
import com.education.studentcenter.service.LearningWarningService;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
public class LearningWarningServiceImpl extends ServiceImpl<LearningWarningMapper, LearningWarning> implements LearningWarningService {

    @Override
    public Page<LearningWarning> getWarningList(Long userId, Integer page, Integer size) {
        Page<LearningWarning> pageParam = new Page<>(page, size);
        LambdaQueryWrapper<LearningWarning> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(LearningWarning::getUserId, userId)
                .orderByDesc(LearningWarning::getCreateTime);
        return this.page(pageParam, wrapper);
    }

    @Override
    public boolean handleWarning(Long id) {
        LearningWarning warning = this.getById(id);
        if (warning != null) {
            warning.setIsHandled(1);
            warning.setHandledAt(LocalDateTime.now());
            return this.updateById(warning);
        }
        return false;
    }
}
