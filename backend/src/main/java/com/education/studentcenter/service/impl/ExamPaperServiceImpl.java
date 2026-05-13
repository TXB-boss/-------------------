package com.education.studentcenter.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.education.studentcenter.entity.ExamPaper;
import com.education.studentcenter.mapper.ExamPaperMapper;
import com.education.studentcenter.service.ExamPaperService;
import org.springframework.stereotype.Service;

@Service
public class ExamPaperServiceImpl extends ServiceImpl<ExamPaperMapper, ExamPaper> implements ExamPaperService {
}
