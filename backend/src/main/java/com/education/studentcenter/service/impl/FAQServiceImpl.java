package com.education.studentcenter.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.education.studentcenter.entity.FAQ;
import com.education.studentcenter.mapper.FAQMapper;
import com.education.studentcenter.service.FAQService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class FAQServiceImpl extends ServiceImpl<FAQMapper, FAQ> implements FAQService {

    @Override
    public Page<FAQ> getHotFAQs(Integer page, Integer size) {
        Page<FAQ> pageParam = new Page<>(page, size);
        LambdaQueryWrapper<FAQ> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(FAQ::getIsDeleted, 0)
                .eq(FAQ::getIsHot, 1)
                .orderByDesc(FAQ::getViewCount)
                .orderByAsc(FAQ::getSortOrder);
        return this.page(pageParam, wrapper);
    }

    @Override
    public Page<FAQ> getFAQByCategory(Long categoryId, Integer page, Integer size) {
        Page<FAQ> pageParam = new Page<>(page, size);
        LambdaQueryWrapper<FAQ> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(FAQ::getCategoryId, categoryId)
                .eq(FAQ::getIsDeleted, 0)
                .orderByAsc(FAQ::getSortOrder);
        return this.page(pageParam, wrapper);
    }

    @Override
    public Page<FAQ> searchFAQ(String keyword, Integer page, Integer size) {
        Page<FAQ> pageParam = new Page<>(page, size);
        LambdaQueryWrapper<FAQ> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(FAQ::getIsDeleted, 0)
                .and(w -> w.like(FAQ::getQuestion, keyword).or().like(FAQ::getAnswer, keyword))
                .orderByAsc(FAQ::getSortOrder);
        return this.page(pageParam, wrapper);
    }

    @Override
    public FAQ getFAQDetail(Long id) {
        FAQ faq = this.getById(id);
        if (faq != null) {
            faq.setViewCount(faq.getViewCount() == null ? 1 : faq.getViewCount() + 1);
            this.updateById(faq);
        }
        return faq;
    }

    @Override
    public boolean createFAQ(FAQ faq) {
        if (faq.getViewCount() == null) {
            faq.setViewCount(0);
        }
        if (faq.getSortOrder() == null) {
            faq.setSortOrder(0);
        }
        if (faq.getIsHot() == null) {
            faq.setIsHot(0);
        }
        return this.save(faq);
    }

    @Override
    public boolean updateFAQ(FAQ faq) {
        return this.updateById(faq);
    }

    @Override
    public boolean deleteFAQ(Long id) {
        return this.removeById(id);
    }
}
