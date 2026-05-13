package com.education.studentcenter.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.education.studentcenter.entity.SubmissionRecord;
import com.education.studentcenter.mapper.SubmissionRecordMapper;
import com.education.studentcenter.service.SubmissionRecordService;
import org.springframework.stereotype.Service;

@Service
public class SubmissionRecordServiceImpl extends ServiceImpl<SubmissionRecordMapper, SubmissionRecord> implements SubmissionRecordService {
}
