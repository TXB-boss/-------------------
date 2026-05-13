package com.education.studentcenter.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.education.studentcenter.entity.ExamAnswer;
import com.education.studentcenter.mapper.ExamAnswerMapper;
import com.education.studentcenter.service.ExamAnswerService;
import org.springframework.stereotype.Service;

@Service
public class ExamAnswerServiceImpl extends ServiceImpl<ExamAnswerMapper, ExamAnswer> implements ExamAnswerService {
}
