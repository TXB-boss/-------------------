package com.education.studentcenter.controller;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.education.studentcenter.common.Result;
import com.education.studentcenter.entity.Comment;
import com.education.studentcenter.service.CommentService;
import com.education.studentcenter.util.UserContextUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/comments")
@RequiredArgsConstructor
public class CommentController {

    private final CommentService commentService;

    @GetMapping("/course/{courseId}")
    public Result<Page<Comment>> getCommentsByCourse(
            @PathVariable Long courseId,
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size) {
        Page<Comment> comments = commentService.getCommentsByCourse(courseId, page, size);
        return Result.success(comments);
    }

    @PostMapping
    public Result<String> addComment(@RequestBody Comment comment) {
        Long userId = UserContextUtil.getCurrentUserId();
        comment.setUserId(userId);
        boolean success = commentService.addComment(comment);
        return success ? Result.success("评论成功") : Result.error("评论失败");
    }

    @DeleteMapping("/{id}")
    public Result<String> deleteComment(@PathVariable Long id) {
        Long userId = UserContextUtil.getCurrentUserId();
        boolean success = commentService.deleteComment(id, userId);
        return success ? Result.success("删除成功") : Result.error("删除失败");
    }

    @PostMapping("/{id}/like")
    public Result<String> likeComment(@PathVariable Long id) {
        boolean success = commentService.likeComment(id);
        return success ? Result.success("点赞成功") : Result.error("点赞失败");
    }
}
