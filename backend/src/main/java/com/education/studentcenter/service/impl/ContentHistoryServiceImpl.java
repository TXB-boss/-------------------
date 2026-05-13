package com.education.studentcenter.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.education.studentcenter.entity.ContentHistory;
import com.education.studentcenter.mapper.ContentHistoryMapper;
import com.education.studentcenter.service.ContentHistoryService;
import org.springframework.stereotype.Service;

@Service
public class ContentHistoryServiceImpl extends ServiceImpl<ContentHistoryMapper, ContentHistory> implements ContentHistoryService {
}
