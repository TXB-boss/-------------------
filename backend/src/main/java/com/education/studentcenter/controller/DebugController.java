package com.education.studentcenter.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.education.studentcenter.common.Result;
import com.education.studentcenter.entity.*;
import com.education.studentcenter.mapper.*;
import com.education.studentcenter.util.UserContextUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/debug")
@RequiredArgsConstructor
public class DebugController {

    private final StudentUserMapper studentUserMapper;
    private final CourseMapper courseMapper;
    private final CourseEnrollmentMapper courseEnrollmentMapper;
    private final HomeworkMapper homeworkMapper;
    private final TrainingMapper trainingMapper;
    private final TeamMapper teamMapper;
    private final TeamMemberMapper teamMemberMapper;

    @GetMapping("/user-info")
    public Result<Map<String, Object>> getCurrentUserInfo() {
        Map<String, Object> result = new HashMap<>();
        Long userId = UserContextUtil.getCurrentUserId();
        result.put("userId", userId);
        result.put("userIdStr", userId != null ? userId.toString() : "null");

        if (userId != null) {
            StudentUser user = studentUserMapper.selectById(userId);
            result.put("user", user);
        }

        return Result.success(result);
    }

    @GetMapping("/all-users")
    public Result<List<StudentUser>> getAllUsers() {
        LambdaQueryWrapper<StudentUser> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(StudentUser::getDeleted, 0);
        return Result.success(studentUserMapper.selectList(wrapper));
    }

    @GetMapping("/user-enrollments/{userId}")
    public Result<List<CourseEnrollment>> getUserEnrollments(@PathVariable Long userId) {
        LambdaQueryWrapper<CourseEnrollment> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(CourseEnrollment::getUserId, userId);
        return Result.success(courseEnrollmentMapper.selectList(wrapper));
    }

    @GetMapping("/all-courses")
    public Result<List<Course>> getAllCourses() {
        LambdaQueryWrapper<Course> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Course::getDeleted, 0);
        return Result.success(courseMapper.selectList(wrapper));
    }

    @GetMapping("/all-homework")
    public Result<List<Homework>> getAllHomework() {
        LambdaQueryWrapper<Homework> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Homework::getDeleted, 0);
        return Result.success(homeworkMapper.selectList(wrapper));
    }

    @GetMapping("/all-trainings")
    public Result<List<Training>> getAllTrainings() {
        LambdaQueryWrapper<Training> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Training::getDeleted, 0);
        return Result.success(trainingMapper.selectList(wrapper));
    }

    @GetMapping("/all-teams")
    public Result<List<Team>> getAllTeams() {
        LambdaQueryWrapper<Team> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Team::getDeleted, 0);
        return Result.success(teamMapper.selectList(wrapper));
    }

    @GetMapping("/all-team-members")
    public Result<List<TeamMember>> getAllTeamMembers() {
        LambdaQueryWrapper<TeamMember> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(TeamMember::getIsDeleted, 0);
        return Result.success(teamMemberMapper.selectList(wrapper));
    }
}
