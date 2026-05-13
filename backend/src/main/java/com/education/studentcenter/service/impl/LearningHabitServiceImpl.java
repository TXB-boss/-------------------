package com.education.studentcenter.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.education.studentcenter.entity.LearningHabit;
import com.education.studentcenter.mapper.LearningHabitMapper;
import com.education.studentcenter.service.LearningHabitService;
import org.springframework.stereotype.Service;

@Service
public class LearningHabitServiceImpl extends ServiceImpl<LearningHabitMapper, LearningHabit> implements LearningHabitService {
}
