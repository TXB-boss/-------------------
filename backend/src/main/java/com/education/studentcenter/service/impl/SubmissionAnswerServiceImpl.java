package com.education.studentcenter.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.education.studentcenter.entity.SubmissionAnswer;
import com.education.studentcenter.mapper.SubmissionAnswerMapper;
import com.education.studentcenter.service.SubmissionAnswerService;
import org.springframework.stereotype.Service;

@Service
public class SubmissionAnswerServiceImpl extends ServiceImpl<SubmissionAnswerMapper, SubmissionAnswer> implements SubmissionAnswerService {
}
