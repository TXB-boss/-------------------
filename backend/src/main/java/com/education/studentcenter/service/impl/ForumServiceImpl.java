package com.education.studentcenter.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.education.studentcenter.entity.ForumPost;
import com.education.studentcenter.entity.ForumReply;
import com.education.studentcenter.mapper.ForumPostMapper;
import com.education.studentcenter.mapper.ForumReplyMapper;
import com.education.studentcenter.service.ForumService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ForumServiceImpl extends ServiceImpl<ForumPostMapper, ForumPost> implements ForumService {

    private final ForumReplyMapper forumReplyMapper;

    @Override
    public Page<ForumPost> getPostsByCourse(Long courseId, Integer page, Integer size) {
        Page<ForumPost> pageParam = new Page<>(page, size);
        LambdaQueryWrapper<ForumPost> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ForumPost::getCourseId, courseId)
                .eq(ForumPost::getDeleted, 0)
                .orderByDesc(ForumPost::getIsTop)
                .orderByDesc(ForumPost::getCreateTime);
        return this.page(pageParam, wrapper);
    }

    @Override
    public ForumPost getPostDetail(Long id) {
        ForumPost post = this.getById(id);
        if (post != null) {
            post.setViewCount(post.getViewCount() == null ? 1 : post.getViewCount() + 1);
            this.updateById(post);
        }
        return post;
    }

    @Override
    public boolean createPost(ForumPost post) {
        post.setViewCount(0);
        post.setReplyCount(0);
        return this.save(post);
    }

    @Override
    @Transactional
    public boolean replyPost(ForumReply reply) {
        boolean success = forumReplyMapper.insert(reply) > 0;
        if (success) {
            ForumPost post = this.getById(reply.getPostId());
            if (post != null) {
                post.setReplyCount(post.getReplyCount() == null ? 1 : post.getReplyCount() + 1);
                this.updateById(post);
            }
        }
        return success;
    }

    @Override
    public Page<ForumReply> getRepliesByPost(Long postId, Integer page, Integer size) {
        Page<ForumReply> pageParam = new Page<>(page, size);
        LambdaQueryWrapper<ForumReply> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ForumReply::getPostId, postId)
                .eq(ForumReply::getIsDeleted, 0)
                .orderByAsc(ForumReply::getCreateTime);
        Page<ForumReply> resultPage = new Page<>(page, size);
        resultPage.setRecords(forumReplyMapper.selectList(wrapper));
        resultPage.setTotal(resultPage.getRecords().size());
        return resultPage;
    }
}
