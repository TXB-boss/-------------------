package com.education.studentcenter.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.education.studentcenter.entity.StudyGroup;
import com.education.studentcenter.mapper.StudyGroupMapper;
import com.education.studentcenter.service.StudyGroupService;
import org.springframework.stereotype.Service;

@Service
public class StudyGroupServiceImpl extends ServiceImpl<StudyGroupMapper, StudyGroup> implements StudyGroupService {
}
