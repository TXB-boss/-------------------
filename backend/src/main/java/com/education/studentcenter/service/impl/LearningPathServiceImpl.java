package com.education.studentcenter.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.education.studentcenter.entity.LearningPath;
import com.education.studentcenter.mapper.LearningPathMapper;
import com.education.studentcenter.service.LearningPathService;
import org.springframework.stereotype.Service;

@Service
public class LearningPathServiceImpl extends ServiceImpl<LearningPathMapper, LearningPath> implements LearningPathService {
}
