package com.education.studentcenter.service;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.education.studentcenter.entity.UserPreference;

import java.util.List;

public interface UserPreferenceService extends IService<UserPreference> {
    Page<UserPreference> getUserPreferences(Long userId, Integer page, Integer size);
    
    List<UserPreference> getPreferencesByType(Long userId, String targetType);
    
    boolean addPreference(UserPreference preference);
    
    boolean removePreference(Long id);
}

