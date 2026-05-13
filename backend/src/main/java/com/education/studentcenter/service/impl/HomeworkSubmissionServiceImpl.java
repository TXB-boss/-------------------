package com.education.studentcenter.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.education.studentcenter.entity.HomeworkSubmission;
import com.education.studentcenter.mapper.HomeworkSubmissionMapper;
import com.education.studentcenter.service.HomeworkSubmissionService;
import org.springframework.stereotype.Service;

@Service
public class HomeworkSubmissionServiceImpl extends ServiceImpl<HomeworkSubmissionMapper, HomeworkSubmission> implements HomeworkSubmissionService {
}
