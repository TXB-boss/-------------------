package com.education.studentcenter.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.conditions.update.LambdaUpdateWrapper;
import com.education.studentcenter.common.Result;
import com.education.studentcenter.entity.*;
import com.education.studentcenter.mapper.*;
import com.education.studentcenter.util.UserContextUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/study-groups/{id}")
@RequiredArgsConstructor
public class GroupPeerReviewController {

    private final GroupPeerReviewMapper groupPeerReviewMapper;
    private final GroupPeerReviewItemMapper groupPeerReviewItemMapper;

    @GetMapping("/peer-reviews")
    public Result<List<GroupPeerReview>> getPeerReviews(@PathVariable Long id) {
        List<GroupPeerReview> reviews = groupPeerReviewMapper.selectList(
            new LambdaQueryWrapper<GroupPeerReview>()
                .eq(GroupPeerReview::getGroupId, id)
                .eq(GroupPeerReview::getIsDeleted, 0)
                .orderByDesc(GroupPeerReview::getCreateTime)
        );
        return Result.success(reviews);
    }

    @PostMapping("/peer-reviews")
    public Result<GroupPeerReview> createPeerReview(@PathVariable Long id, @RequestBody GroupPeerReview review) {
        Long userId = UserContextUtil.getCurrentUserId();
        review.setGroupId(id);
        review.setReviewerId(userId);
        groupPeerReviewMapper.insert(review);
        return Result.success(review);
    }

    @GetMapping("/peer-reviews/{reviewId}")
    public Result<GroupPeerReview> getPeerReview(@PathVariable Long id, @PathVariable Long reviewId) {
        GroupPeerReview review = groupPeerReviewMapper.selectById(reviewId);
        return Result.success(review);
    }

    @PutMapping("/peer-reviews/{reviewId}")
    public Result<GroupPeerReview> updatePeerReview(@PathVariable Long id, @PathVariable Long reviewId, @RequestBody GroupPeerReview review) {
        review.setId(reviewId);
        groupPeerReviewMapper.updateById(review);
        return Result.success(groupPeerReviewMapper.selectById(reviewId));
    }

    @DeleteMapping("/peer-reviews/{reviewId}")
    public Result<Void> deletePeerReview(@PathVariable Long id, @PathVariable Long reviewId) {
        groupPeerReviewMapper.update(
            null,
            new LambdaUpdateWrapper<GroupPeerReview>()
                .eq(GroupPeerReview::getId, reviewId)
                .set(GroupPeerReview::getIsDeleted, 1)
        );
        return Result.success();
    }

    @GetMapping("/peer-reviews/{reviewId}/items")
    public Result<List<GroupPeerReviewItem>> getPeerReviewItems(@PathVariable Long id, @PathVariable Long reviewId) {
        List<GroupPeerReviewItem> items = groupPeerReviewItemMapper.selectList(
            new LambdaQueryWrapper<GroupPeerReviewItem>()
                .eq(GroupPeerReviewItem::getReviewId, reviewId)
        );
        return Result.success(items);
    }

    @PostMapping("/peer-reviews/{reviewId}/items")
    public Result<GroupPeerReviewItem> createPeerReviewItem(@PathVariable Long id, @PathVariable Long reviewId, @RequestBody GroupPeerReviewItem item) {
        item.setReviewId(reviewId);
        groupPeerReviewItemMapper.insert(item);
        return Result.success(item);
    }

    @PutMapping("/peer-reviews/{reviewId}/items/{itemId}")
    public Result<GroupPeerReviewItem> updatePeerReviewItem(@PathVariable Long id, @PathVariable Long reviewId, @PathVariable Long itemId, @RequestBody GroupPeerReviewItem item) {
        item.setId(itemId);
        groupPeerReviewItemMapper.updateById(item);
        return Result.success(groupPeerReviewItemMapper.selectById(itemId));
    }

    @DeleteMapping("/peer-reviews/{reviewId}/items/{itemId}")
    public Result<Void> deletePeerReviewItem(@PathVariable Long id, @PathVariable Long reviewId, @PathVariable Long itemId) {
        groupPeerReviewItemMapper.deleteById(itemId);
        return Result.success();
    }
}
