package com.education.studentcenter.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.conditions.update.LambdaUpdateWrapper;
import com.education.studentcenter.common.Result;
import com.education.studentcenter.entity.*;
import com.education.studentcenter.service.*;
import com.education.studentcenter.mapper.*;
import com.education.studentcenter.util.UserContextUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/study-groups/{id}")
@RequiredArgsConstructor
public class GroupCollaborationController {

    private final GroupCollaborationService groupCollaborationService;
    private final GroupSharedResourceMapper groupSharedResourceMapper;
    private final GroupDiscussionMapper groupDiscussionMapper;
    private final GroupDiscussionReplyMapper groupDiscussionReplyMapper;
    private final GroupCollaborativeNoteMapper groupCollaborativeNoteMapper;

    @GetMapping("/notes")
    public Result<List<GroupCollaborativeNote>> getNotes(@PathVariable Long id) {
        List<GroupCollaborativeNote> notes = groupCollaborativeNoteMapper.selectList(
            new LambdaQueryWrapper<GroupCollaborativeNote>()
                .eq(GroupCollaborativeNote::getGroupId, id)
                .eq(GroupCollaborativeNote::getIsDeleted, 0)
                .orderByDesc(GroupCollaborativeNote::getCreateTime)
        );
        return Result.success(notes);
    }

    @PostMapping("/notes")
    public Result<GroupCollaborativeNote> createNote(@PathVariable Long id, @RequestBody GroupCollaborativeNote note) {
        Long userId = UserContextUtil.getCurrentUserId();
        note.setGroupId(id);
        note.setCreatorId(userId);
        groupCollaborativeNoteMapper.insert(note);
        return Result.success(note);
    }

    @GetMapping("/notes/{noteId}")
    public Result<GroupCollaborativeNote> getNote(@PathVariable Long id, @PathVariable Long noteId) {
        GroupCollaborativeNote note = groupCollaborativeNoteMapper.selectById(noteId);
        return Result.success(note);
    }

    @PutMapping("/notes/{noteId}")
    public Result<GroupCollaborativeNote> updateNote(@PathVariable Long id, @PathVariable Long noteId, @RequestBody GroupCollaborativeNote note) {
        note.setId(noteId);
        groupCollaborativeNoteMapper.updateById(note);
        return Result.success(groupCollaborativeNoteMapper.selectById(noteId));
    }

    @DeleteMapping("/notes/{noteId}")
    public Result<Void> deleteNote(@PathVariable Long id, @PathVariable Long noteId) {
        groupCollaborativeNoteMapper.update(
            null,
            new LambdaUpdateWrapper<GroupCollaborativeNote>()
                .eq(GroupCollaborativeNote::getId, noteId)
                .set(GroupCollaborativeNote::getIsDeleted, 1)
        );
        return Result.success();
    }

    @GetMapping("/resources")
    public Result<List<GroupSharedResource>> getResources(@PathVariable Long id) {
        List<GroupSharedResource> resources = groupSharedResourceMapper.selectList(
            new LambdaQueryWrapper<GroupSharedResource>()
                .eq(GroupSharedResource::getGroupId, id)
                .eq(GroupSharedResource::getIsDeleted, 0)
                .orderByDesc(GroupSharedResource::getCreateTime)
        );
        return Result.success(resources);
    }

    @PostMapping("/resources")
    public Result<GroupSharedResource> uploadResource(@PathVariable Long id, @RequestBody GroupSharedResource resource) {
        Long userId = UserContextUtil.getCurrentUserId();
        resource.setGroupId(id);
        resource.setUploaderId(userId);
        groupSharedResourceMapper.insert(resource);
        return Result.success(resource);
    }

    @DeleteMapping("/resources/{resourceId}")
    public Result<Void> deleteResource(@PathVariable Long id, @PathVariable Long resourceId) {
        groupSharedResourceMapper.update(
            null,
            new LambdaUpdateWrapper<GroupSharedResource>()
                .eq(GroupSharedResource::getId, resourceId)
                .set(GroupSharedResource::getIsDeleted, 1)
        );
        return Result.success();
    }

    @GetMapping("/discussions")
    public Result<List<GroupDiscussion>> getDiscussions(@PathVariable Long id) {
        List<GroupDiscussion> discussions = groupDiscussionMapper.selectList(
            new LambdaQueryWrapper<GroupDiscussion>()
                .eq(GroupDiscussion::getGroupId, id)
                .eq(GroupDiscussion::getIsDeleted, 0)
                .orderByDesc(GroupDiscussion::getCreateTime)
        );
        return Result.success(discussions);
    }

    @PostMapping("/discussions")
    public Result<GroupDiscussion> createDiscussion(@PathVariable Long id, @RequestBody GroupDiscussion discussion) {
        Long userId = UserContextUtil.getCurrentUserId();
        discussion.setGroupId(id);
        discussion.setCreatorId(userId);
        groupDiscussionMapper.insert(discussion);
        return Result.success(discussion);
    }

    @GetMapping("/discussions/{discussionId}")
    public Result<GroupDiscussion> getDiscussion(@PathVariable Long id, @PathVariable Long discussionId) {
        GroupDiscussion discussion = groupDiscussionMapper.selectById(discussionId);
        return Result.success(discussion);
    }

    @PutMapping("/discussions/{discussionId}")
    public Result<GroupDiscussion> updateDiscussion(@PathVariable Long id, @PathVariable Long discussionId, @RequestBody GroupDiscussion discussion) {
        discussion.setId(discussionId);
        groupDiscussionMapper.updateById(discussion);
        return Result.success(groupDiscussionMapper.selectById(discussionId));
    }

    @DeleteMapping("/discussions/{discussionId}")
    public Result<Void> deleteDiscussion(@PathVariable Long id, @PathVariable Long discussionId) {
        groupDiscussionMapper.update(
            null,
            new LambdaUpdateWrapper<GroupDiscussion>()
                .eq(GroupDiscussion::getId, discussionId)
                .set(GroupDiscussion::getIsDeleted, 1)
        );
        return Result.success();
    }

    @GetMapping("/discussions/{discussionId}/replies")
    public Result<List<GroupDiscussionReply>> getReplies(@PathVariable Long id, @PathVariable Long discussionId) {
        List<GroupDiscussionReply> replies = groupDiscussionReplyMapper.selectList(
            new LambdaQueryWrapper<GroupDiscussionReply>()
                .eq(GroupDiscussionReply::getDiscussionId, discussionId)
                .eq(GroupDiscussionReply::getIsDeleted, 0)
                .orderByDesc(GroupDiscussionReply::getCreateTime)
        );
        return Result.success(replies);
    }

    @PostMapping("/discussions/{discussionId}/replies")
    public Result<GroupDiscussionReply> createReply(@PathVariable Long id, @PathVariable Long discussionId, @RequestBody GroupDiscussionReply reply) {
        Long userId = UserContextUtil.getCurrentUserId();
        reply.setDiscussionId(discussionId);
        reply.setUserId(userId);
        groupDiscussionReplyMapper.insert(reply);
        return Result.success(reply);
    }

    @DeleteMapping("/discussions/{discussionId}/replies/{replyId}")
    public Result<Void> deleteReply(@PathVariable Long id, @PathVariable Long discussionId, @PathVariable Long replyId) {
        groupDiscussionReplyMapper.update(
            null,
            new LambdaUpdateWrapper<GroupDiscussionReply>()
                .eq(GroupDiscussionReply::getId, replyId)
                .set(GroupDiscussionReply::getIsDeleted, 1)
        );
        return Result.success();
    }
}
