package com.education.studentcenter.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.education.studentcenter.entity.Section;
import com.education.studentcenter.mapper.SectionMapper;
import com.education.studentcenter.service.SectionService;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class SectionServiceImpl extends ServiceImpl<SectionMapper, Section> implements SectionService {
    @Override
    public List<Section> getSectionsByChapterId(Long chapterId) {
        LambdaQueryWrapper<Section> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Section::getChapterId, chapterId)
                .orderByAsc(Section::getSortOrder);
        return this.list(wrapper);
    }

    @Override
    public Section getSectionDetail(Long sectionId) {
        return this.getById(sectionId);
    }
}
