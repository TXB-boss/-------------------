package com.education.studentcenter.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.education.studentcenter.entity.CourseEnrollment;
import com.education.studentcenter.mapper.CourseEnrollmentMapper;
import com.education.studentcenter.service.CourseEnrollmentService;
import org.springframework.stereotype.Service;

@Service
public class CourseEnrollmentServiceImpl extends ServiceImpl<CourseEnrollmentMapper, CourseEnrollment> implements CourseEnrollmentService {
}
