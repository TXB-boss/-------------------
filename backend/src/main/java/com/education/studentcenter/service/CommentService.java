package com.education.studentcenter.service;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.education.studentcenter.entity.Comment;

public interface CommentService extends IService<Comment> {
    Page<Comment> getCommentsByCourse(Long courseId, Integer page, Integer size);
    boolean addComment(Comment comment);
    boolean deleteComment(Long id, Long userId);
    boolean likeComment(Long id);
}
