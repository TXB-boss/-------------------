package com.education.studentcenter.service;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.education.studentcenter.entity.ForumPost;
import com.education.studentcenter.entity.ForumReply;

public interface ForumService extends IService<ForumPost> {
    Page<ForumPost> getPostsByCourse(Long courseId, Integer page, Integer size);
    ForumPost getPostDetail(Long id);
    boolean createPost(ForumPost post);
    boolean replyPost(ForumReply reply);
    Page<ForumReply> getRepliesByPost(Long postId, Integer page, Integer size);
}
