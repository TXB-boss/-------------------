package com.education.studentcenter.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.education.studentcenter.entity.HomeworkQuestion;
import com.education.studentcenter.mapper.HomeworkQuestionMapper;
import com.education.studentcenter.service.HomeworkQuestionService;
import org.springframework.stereotype.Service;

@Service
public class HomeworkQuestionServiceImpl extends ServiceImpl<HomeworkQuestionMapper, HomeworkQuestion> implements HomeworkQuestionService {
}
