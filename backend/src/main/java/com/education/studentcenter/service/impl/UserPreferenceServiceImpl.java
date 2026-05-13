package com.education.studentcenter.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.education.studentcenter.entity.UserPreference;
import com.education.studentcenter.mapper.UserPreferenceMapper;
import com.education.studentcenter.service.UserPreferenceService;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class UserPreferenceServiceImpl extends ServiceImpl<UserPreferenceMapper, UserPreference> implements UserPreferenceService {

    @Override
    public Page<UserPreference> getUserPreferences(Long userId, Integer page, Integer size) {
        Page<UserPreference> pageParam = new Page<>(page, size);
        LambdaQueryWrapper<UserPreference> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(UserPreference::getUserId, userId)
                .orderByDesc(UserPreference::getCreateTime);
        return this.page(pageParam, wrapper);
    }

    @Override
    public List<UserPreference> getPreferencesByType(Long userId, String targetType) {
        LambdaQueryWrapper<UserPreference> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(UserPreference::getUserId, userId)
                .eq(UserPreference::getTargetType, targetType);
        return this.list(wrapper);
    }

    @Override
    public boolean addPreference(UserPreference preference) {
        return this.save(preference);
    }

    @Override
    public boolean removePreference(Long id) {
        return this.removeById(id);
    }
}

