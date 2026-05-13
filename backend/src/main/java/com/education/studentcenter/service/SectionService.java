package com.education.studentcenter.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.education.studentcenter.entity.Section;
import java.util.List;

public interface SectionService extends IService<Section> {
    List<Section> getSectionsByChapterId(Long chapterId);
    Section getSectionDetail(Long sectionId);
}
