package com.education.studentcenter.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.education.studentcenter.entity.ActionLog;
import com.education.studentcenter.mapper.ActionLogMapper;
import com.education.studentcenter.service.ActionLogService;
import org.springframework.stereotype.Service;

@Service
public class ActionLogServiceImpl extends ServiceImpl<ActionLogMapper, ActionLog> implements ActionLogService {
}
