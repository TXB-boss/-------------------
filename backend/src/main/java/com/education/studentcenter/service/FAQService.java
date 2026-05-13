package com.education.studentcenter.service;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.education.studentcenter.entity.FAQ;

public interface FAQService extends IService<FAQ> {
    Page<FAQ> getHotFAQs(Integer page, Integer size);
    Page<FAQ> getFAQByCategory(Long categoryId, Integer page, Integer size);
    Page<FAQ> searchFAQ(String keyword, Integer page, Integer size);
    FAQ getFAQDetail(Long id);
    boolean createFAQ(FAQ faq);
    boolean updateFAQ(FAQ faq);
    boolean deleteFAQ(Long id);
}

