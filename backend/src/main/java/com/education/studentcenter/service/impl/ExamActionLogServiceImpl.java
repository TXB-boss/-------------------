package com.education.studentcenter.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.education.studentcenter.entity.ExamActionLog;
import com.education.studentcenter.mapper.ExamActionLogMapper;
import com.education.studentcenter.service.ExamActionLogService;
import org.springframework.stereotype.Service;

@Service
public class ExamActionLogServiceImpl extends ServiceImpl<ExamActionLogMapper, ExamActionLog> implements ExamActionLogService {
}
