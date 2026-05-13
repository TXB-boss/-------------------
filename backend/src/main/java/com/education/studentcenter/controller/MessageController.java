package com.education.studentcenter.controller;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.education.studentcenter.common.Result;
import com.education.studentcenter.entity.Message;
import com.education.studentcenter.service.MessageService;
import com.education.studentcenter.util.UserContextUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/messages")
@RequiredArgsConstructor
public class MessageController {

    private final MessageService messageService;

    @GetMapping("/my")
    public Result<Page<Message>> getMyMessages(
            @RequestParam(required = false) Integer type,
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size) {
        Long userId = UserContextUtil.getCurrentUserId();
        Page<Message> messages = messageService.getMyMessages(userId, type, page, size);
        return Result.success(messages);
    }

    @GetMapping("/unread/count")
    public Result<Integer> getUnreadCount() {
        Long userId = UserContextUtil.getCurrentUserId();
        int count = messageService.getUnreadCount(userId);
        return Result.success(count);
    }

    @PutMapping("/{id}/read")
    public Result<String> markAsRead(@PathVariable Long id) {
        Long userId = UserContextUtil.getCurrentUserId();
        boolean success = messageService.markAsRead(id, userId);
        return success ? Result.success("标记成功") : Result.error("标记失败");
    }

    @PutMapping("/read-all")
    public Result<String> markAllAsRead() {
        Long userId = UserContextUtil.getCurrentUserId();
        boolean success = messageService.markAllAsRead(userId);
        return success ? Result.success("全部标记成功") : Result.error("标记失败");
    }
}
