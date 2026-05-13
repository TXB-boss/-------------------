package com.education.studentcenter.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.education.studentcenter.entity.GroupCollaborativeNote;
import com.education.studentcenter.mapper.GroupCollaborativeNoteMapper;
import com.education.studentcenter.service.GroupCollaborationService;
import org.springframework.stereotype.Service;

@Service
public class GroupCollaborationServiceImpl extends ServiceImpl<GroupCollaborativeNoteMapper, GroupCollaborativeNote> implements GroupCollaborationService {
}
