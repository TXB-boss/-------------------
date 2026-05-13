package com.education.studentcenter.controller;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.education.studentcenter.common.Result;
import com.education.studentcenter.entity.FAQ;
import com.education.studentcenter.service.FAQService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/faq")
@RequiredArgsConstructor
public class FAQController {

    private final FAQService faqService;

    @GetMapping("/hot")
    public Result<Page<FAQ>> getHotFAQs(
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size) {
        Page<FAQ> faqs = faqService.getHotFAQs(page, size);
        return Result.success(faqs);
    }

    @GetMapping("/category/{categoryId}")
    public Result<Page<FAQ>> getFAQByCategory(
            @PathVariable Long categoryId,
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size) {
        Page<FAQ> faqs = faqService.getFAQByCategory(categoryId, page, size);
        return Result.success(faqs);
    }

    @GetMapping("/search")
    public Result<Page<FAQ>> searchFAQ(
            @RequestParam String keyword,
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size) {
        Page<FAQ> faqs = faqService.searchFAQ(keyword, page, size);
        return Result.success(faqs);
    }

    @GetMapping("/{id}")
    public Result<FAQ> getFAQDetail(@PathVariable Long id) {
        FAQ faq = faqService.getFAQDetail(id);
        return faq != null ? Result.success(faq) : Result.error("FAQ不存在");
    }

    @PostMapping
    public Result<String> createFAQ(@RequestBody FAQ faq) {
        boolean success = faqService.createFAQ(faq);
        return success ? Result.success("创建成功") : Result.error("创建失败");
    }

    @PutMapping
    public Result<String> updateFAQ(@RequestBody FAQ faq) {
        boolean success = faqService.updateFAQ(faq);
        return success ? Result.success("更新成功") : Result.error("更新失败");
    }

    @DeleteMapping("/{id}")
    public Result<String> deleteFAQ(@PathVariable Long id) {
        boolean success = faqService.deleteFAQ(id);
        return success ? Result.success("删除成功") : Result.error("删除失败");
    }
}
