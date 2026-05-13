package com.education.studentcenter.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.education.studentcenter.entity.LearningGoal;
import com.education.studentcenter.mapper.LearningGoalMapper;
import com.education.studentcenter.service.LearningGoalService;
import org.springframework.stereotype.Service;

@Service
public class LearningGoalServiceImpl extends ServiceImpl<LearningGoalMapper, LearningGoal> implements LearningGoalService {
}
