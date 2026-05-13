package com.education.studentcenter.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.education.studentcenter.entity.LearningPathNode;
import com.education.studentcenter.mapper.LearningPathNodeMapper;
import com.education.studentcenter.service.LearningPathNodeService;
import org.springframework.stereotype.Service;

@Service
public class LearningPathNodeServiceImpl extends ServiceImpl<LearningPathNodeMapper, LearningPathNode> implements LearningPathNodeService {
}
