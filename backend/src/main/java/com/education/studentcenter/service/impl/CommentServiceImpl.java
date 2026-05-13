package com.education.studentcenter.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.education.studentcenter.entity.Comment;
import com.education.studentcenter.mapper.CommentMapper;
import com.education.studentcenter.service.CommentService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class CommentServiceImpl extends ServiceImpl<CommentMapper, Comment> implements CommentService {

    @Override
    public Page<Comment> getCommentsByCourse(Long courseId, Integer page, Integer size) {
        Page<Comment> pageParam = new Page<>(page, size);
        LambdaQueryWrapper<Comment> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Comment::getCourseId, courseId)
                .eq(Comment::getIsDeleted, 0)
                .orderByDesc(Comment::getCreateTime);
        return this.page(pageParam, wrapper);
    }

    @Override
    public boolean addComment(Comment comment) {
        return this.save(comment);
    }

    @Override
    public boolean deleteComment(Long id, Long userId) {
        LambdaQueryWrapper<Comment> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Comment::getId, id)
                .eq(Comment::getUserId, userId);
        return this.remove(wrapper);
    }

    @Override
    public boolean likeComment(Long id) {
        Comment comment = this.getById(id);
        if (comment != null) {
            comment.setLikeCount(comment.getLikeCount() == null ? 1 : comment.getLikeCount() + 1);
            return this.updateById(comment);
        }
        return false;
    }
}
