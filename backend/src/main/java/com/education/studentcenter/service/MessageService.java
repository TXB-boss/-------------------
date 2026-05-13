package com.education.studentcenter.service;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.education.studentcenter.entity.Message;

public interface MessageService extends IService<Message> {
    Page<Message> getMyMessages(Long userId, Integer type, Integer page, Integer size);
    boolean markAsRead(Long id, Long userId);
    boolean markAllAsRead(Long userId);
    int getUnreadCount(Long userId);
}
