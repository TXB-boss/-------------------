package com.education.studentcenter.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.education.studentcenter.entity.Chapter;
import java.util.List;

public interface ChapterService extends IService<Chapter> {
    List<Chapter> getChaptersByCourseId(Long courseId);
}
