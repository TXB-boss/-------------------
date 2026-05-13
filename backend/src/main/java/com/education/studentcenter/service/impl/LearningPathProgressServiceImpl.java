package com.education.studentcenter.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.education.studentcenter.entity.LearningPathProgress;
import com.education.studentcenter.mapper.LearningPathProgressMapper;
import com.education.studentcenter.service.LearningPathProgressService;
import org.springframework.stereotype.Service;

@Service
public class LearningPathProgressServiceImpl extends ServiceImpl<LearningPathProgressMapper, LearningPathProgress> implements LearningPathProgressService {
}
