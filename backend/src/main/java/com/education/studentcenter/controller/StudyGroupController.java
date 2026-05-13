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
@RequestMapping("/study-groups")
@RequiredArgsConstructor
public class StudyGroupController {

    private final StudyGroupService studyGroupService;
    private final StudyGroupMemberMapper studyGroupMemberMapper;
    private final GroupAnnouncementMapper groupAnnouncementMapper;
    private final GroupTaskMapper groupTaskMapper;

    @GetMapping("")
    public Result<List<StudyGroup>> getStudyGroups() {
        Long userId = UserContextUtil.getCurrentUserId();
        List<StudyGroup> groups = studyGroupService.list(
            new LambdaQueryWrapper<StudyGroup>()
                .eq(StudyGroup::getStatus, 1)
                .orderByDesc(StudyGroup::getCreateTime)
        );
        return Result.success(groups);
    }

    @GetMapping("/my")
    public Result<List<StudyGroup>> getMyStudyGroups() {
        Long userId = UserContextUtil.getCurrentUserId();
        List<StudyGroupMember> members = studyGroupMemberMapper.selectList(
            new LambdaQueryWrapper<StudyGroupMember>()
                .eq(StudyGroupMember::getUserId, userId)
                .eq(StudyGroupMember::getIsDeleted, 0)
        );
        List<Long> groupIds = members.stream().map(StudyGroupMember::getGroupId).toList();
        if (groupIds.isEmpty()) {
            return Result.success(List.of());
        }
        List<StudyGroup> groups = studyGroupService.listByIds(groupIds);
        return Result.success(groups);
    }

    @GetMapping("/{id}")
    public Result<StudyGroup> getStudyGroup(@PathVariable Long id) {
        StudyGroup group = studyGroupService.getById(id);
        return Result.success(group);
    }

    @PostMapping("")
    public Result<StudyGroup> createStudyGroup(@RequestBody StudyGroup group) {
        Long userId = UserContextUtil.getCurrentUserId();
        group.setCreatorId(userId);
        group.setCurrentSize(1);
        group.setStatus(1);
        if (group.getIsPublic() == null) {
            group.setIsPublic(0);
        }
        studyGroupService.save(group);

        StudyGroupMember member = new StudyGroupMember();
        member.setGroupId(group.getId());
        member.setUserId(userId);
        member.setRole("leader");
        member.setStatus(1);
        studyGroupMemberMapper.insert(member);

        return Result.success(group);
    }

    @PutMapping("/{id}")
    public Result<StudyGroup> updateStudyGroup(@PathVariable Long id, @RequestBody StudyGroup group) {
        group.setId(id);
        studyGroupService.updateById(group);
        return Result.success(studyGroupService.getById(id));
    }

    @DeleteMapping("/{id}")
    public Result<Void> deleteStudyGroup(@PathVariable Long id) {
        studyGroupService.update(
            new LambdaUpdateWrapper<StudyGroup>()
                .eq(StudyGroup::getId, id)
                .set(StudyGroup::getStatus, 0)
        );
        return Result.success();
    }

    @GetMapping("/{id}/members")
    public Result<List<StudyGroupMember>> getMembers(@PathVariable Long id) {
        List<StudyGroupMember> members = studyGroupMemberMapper.selectList(
            new LambdaQueryWrapper<StudyGroupMember>()
                .eq(StudyGroupMember::getGroupId, id)
                .eq(StudyGroupMember::getIsDeleted, 0)
        );
        return Result.success(members);
    }

    @PostMapping("/{id}/join")
    public Result<Void> joinGroup(@PathVariable Long id) {
        Long userId = UserContextUtil.getCurrentUserId();
        StudyGroupMember existing = studyGroupMemberMapper.selectOne(
            new LambdaQueryWrapper<StudyGroupMember>()
                .eq(StudyGroupMember::getGroupId, id)
                .eq(StudyGroupMember::getUserId, userId)
                .eq(StudyGroupMember::getIsDeleted, 0)
        );
        if (existing != null) {
            return Result.error("已加入该小组");
        }
        StudyGroupMember member = new StudyGroupMember();
        member.setGroupId(id);
        member.setUserId(userId);
        member.setRole("member");
        member.setStatus(1);
        studyGroupMemberMapper.insert(member);
        
        studyGroupService.update(
            new LambdaUpdateWrapper<StudyGroup>()
                .eq(StudyGroup::getId, id)
                .setSql("current_size = current_size + 1")
        );
        return Result.success();
    }

    @PostMapping("/{id}/members")
    public Result<Void> inviteMember(@PathVariable Long id, @RequestBody StudyGroupMember member) {
        member.setGroupId(id);
        member.setStatus(1);
        studyGroupMemberMapper.insert(member);
        return Result.success();
    }

    @DeleteMapping("/{id}/members/{userId}")
    public Result<Void> removeMember(@PathVariable Long id, @PathVariable Long userId) {
        studyGroupMemberMapper.update(
            null,
            new LambdaUpdateWrapper<StudyGroupMember>()
                .eq(StudyGroupMember::getGroupId, id)
                .eq(StudyGroupMember::getUserId, userId)
                .set(StudyGroupMember::getIsDeleted, 1)
        );
        studyGroupService.update(
            new LambdaUpdateWrapper<StudyGroup>()
                .eq(StudyGroup::getId, id)
                .setSql("current_size = current_size - 1")
        );
        return Result.success();
    }

    @PostMapping("/{id}/leave")
    public Result<Void> leaveGroup(@PathVariable Long id) {
        Long userId = UserContextUtil.getCurrentUserId();
        studyGroupMemberMapper.update(
            null,
            new LambdaUpdateWrapper<StudyGroupMember>()
                .eq(StudyGroupMember::getGroupId, id)
                .eq(StudyGroupMember::getUserId, userId)
                .set(StudyGroupMember::getIsDeleted, 1)
        );
        studyGroupService.update(
            new LambdaUpdateWrapper<StudyGroup>()
                .eq(StudyGroup::getId, id)
                .setSql("current_size = current_size - 1")
        );
        return Result.success();
    }

    @GetMapping("/{id}/announcements")
    public Result<List<GroupAnnouncement>> getAnnouncements(@PathVariable Long id) {
        List<GroupAnnouncement> announcements = groupAnnouncementMapper.selectList(
            new LambdaQueryWrapper<GroupAnnouncement>()
                .eq(GroupAnnouncement::getGroupId, id)
                .eq(GroupAnnouncement::getIsDeleted, 0)
                .orderByDesc(GroupAnnouncement::getIsTop)
                .orderByDesc(GroupAnnouncement::getCreateTime)
        );
        return Result.success(announcements);
    }

    @PostMapping("/{id}/announcements")
    public Result<GroupAnnouncement> createAnnouncement(@PathVariable Long id, @RequestBody GroupAnnouncement announcement) {
        Long userId = UserContextUtil.getCurrentUserId();
        announcement.setGroupId(id);
        announcement.setCreatorId(userId);
        if (announcement.getIsTop() == null) {
            announcement.setIsTop(0);
        }
        groupAnnouncementMapper.insert(announcement);
        return Result.success(announcement);
    }

    @PutMapping("/{id}/announcements/{announcementId}")
    public Result<GroupAnnouncement> updateAnnouncement(@PathVariable Long id, @PathVariable Long announcementId, @RequestBody GroupAnnouncement announcement) {
        announcement.setId(announcementId);
        groupAnnouncementMapper.updateById(announcement);
        return Result.success(groupAnnouncementMapper.selectById(announcementId));
    }

    @DeleteMapping("/{id}/announcements/{announcementId}")
    public Result<Void> deleteAnnouncement(@PathVariable Long id, @PathVariable Long announcementId) {
        groupAnnouncementMapper.update(
            null,
            new LambdaUpdateWrapper<GroupAnnouncement>()
                .eq(GroupAnnouncement::getId, announcementId)
                .set(GroupAnnouncement::getIsDeleted, 1)
        );
        return Result.success();
    }

    @GetMapping("/{id}/tasks")
    public Result<List<GroupTask>> getTasks(@PathVariable Long id) {
        List<GroupTask> tasks = groupTaskMapper.selectList(
            new LambdaQueryWrapper<GroupTask>()
                .eq(GroupTask::getGroupId, id)
                .eq(GroupTask::getIsDeleted, 0)
                .orderByDesc(GroupTask::getCreateTime)
        );
        return Result.success(tasks);
    }

    @PostMapping("/{id}/tasks")
    public Result<GroupTask> createTask(@PathVariable Long id, @RequestBody GroupTask task) {
        Long userId = UserContextUtil.getCurrentUserId();
        task.setGroupId(id);
        task.setCreatorId(userId);
        if (task.getStatus() == null) {
            task.setStatus(0);
        }
        groupTaskMapper.insert(task);
        return Result.success(task);
    }

    @PutMapping("/{id}/tasks/{taskId}")
    public Result<GroupTask> updateTask(@PathVariable Long id, @PathVariable Long taskId, @RequestBody GroupTask task) {
        task.setId(taskId);
        groupTaskMapper.updateById(task);
        return Result.success(groupTaskMapper.selectById(taskId));
    }

    @DeleteMapping("/{id}/tasks/{taskId}")
    public Result<Void> deleteTask(@PathVariable Long id, @PathVariable Long taskId) {
        groupTaskMapper.update(
            null,
            new LambdaUpdateWrapper<GroupTask>()
                .eq(GroupTask::getId, taskId)
                .set(GroupTask::getIsDeleted, 1)
        );
        return Result.success();
    }
}
