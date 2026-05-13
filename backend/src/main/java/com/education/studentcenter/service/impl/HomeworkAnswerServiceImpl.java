package com.education.studentcenter.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.education.studentcenter.entity.HomeworkAnswer;
import com.education.studentcenter.mapper.HomeworkAnswerMapper;
import com.education.studentcenter.service.HomeworkAnswerService;
import org.springframework.stereotype.Service;

@Service
public class HomeworkAnswerServiceImpl extends ServiceImpl<HomeworkAnswerMapper, HomeworkAnswer> implements HomeworkAnswerService {
}
