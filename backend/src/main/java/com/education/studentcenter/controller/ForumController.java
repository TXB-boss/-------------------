package com.education.studentcenter.controller;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.education.studentcenter.common.Result;
import com.education.studentcenter.entity.ForumPost;
import com.education.studentcenter.entity.ForumReply;
import com.education.studentcenter.service.ForumService;
import com.education.studentcenter.util.UserContextUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/forum")
@RequiredArgsConstructor
public class ForumController {

    private final ForumService forumService;

    @GetMapping("/posts/course/{courseId}")
    public Result<Page<ForumPost>> getPostsByCourse(
            @PathVariable Long courseId,
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size) {
        Page<ForumPost> posts = forumService.getPostsByCourse(courseId, page, size);
        return Result.success(posts);
    }

    @GetMapping("/posts/{id}")
    public Result<ForumPost> getPostDetail(@PathVariable Long id) {
        ForumPost post = forumService.getPostDetail(id);
        return post != null ? Result.success(post) : Result.error("帖子不存在");
    }

    @PostMapping("/posts")
    public Result<String> createPost(@RequestBody ForumPost post) {
        Long userId = UserContextUtil.getCurrentUserId();
        post.setUserId(userId);
        boolean success = forumService.createPost(post);
        return success ? Result.success("发帖成功") : Result.error("发帖失败");
    }

    @PostMapping("/posts/reply")
    public Result<String> replyPost(@RequestBody ForumReply reply) {
        Long userId = UserContextUtil.getCurrentUserId();
        reply.setUserId(userId);
        boolean success = forumService.replyPost(reply);
        return success ? Result.success("回复成功") : Result.error("回复失败");
    }
}
