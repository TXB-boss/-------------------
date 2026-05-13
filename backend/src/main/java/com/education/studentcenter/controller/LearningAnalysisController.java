package com.education.studentcenter.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.education.studentcenter.common.Result;
import com.education.studentcenter.entity.*;
import com.education.studentcenter.mapper.*;
import com.education.studentcenter.service.LearningAnalysisService;
import com.education.studentcenter.util.UserContextUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/analysis")
@RequiredArgsConstructor
public class LearningAnalysisController {

    private final LearningAnalysisService learningAnalysisService;
    private final LearningProfileMapper learningProfileMapper;
    private final LearningGoalMapper learningGoalMapper;
    private final LearningHabitMapper learningHabitMapper;
    private final LearningProgressMapper learningProgressMapper;
    private final LearningRecordMapper learningRecordMapper;
    private final LearningPathMapper learningPathMapper;
    private final LearningPathNodeMapper learningPathNodeMapper;
    private final LearningPathProgressMapper learningPathProgressMapper;
    private final LearningWarningMapper learningWarningMapper;

    @GetMapping("/profile")
    public Result<LearningProfile> getLearningProfile() {
        Long userId = UserContextUtil.getCurrentUserId();
        LearningProfile profile = learningAnalysisService.getLearningProfile(userId);
        return Result.success(profile);
    }

    @PutMapping("/profile")
    public Result<LearningProfile> updateLearningProfile(@RequestBody LearningProfile profile) {
        Long userId = UserContextUtil.getCurrentUserId();
        profile.setUserId(userId);
        LambdaQueryWrapper<LearningProfile> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(LearningProfile::getUserId, userId);
        LearningProfile existing = learningProfileMapper.selectOne(wrapper);
        if (existing != null) {
            profile.setId(existing.getId());
            learningProfileMapper.updateById(profile);
        } else {
            learningProfileMapper.insert(profile);
        }
        return Result.success(profile);
    }

    @GetMapping("/behaviors")
    public Result<List<LearningBehavior>> getLearningBehaviors() {
        Long userId = UserContextUtil.getCurrentUserId();
        List<LearningBehavior> behaviors = learningAnalysisService.getLearningBehaviors(userId);
        return Result.success(behaviors);
    }

    @GetMapping("/statistics")
    public Result<Map<String, Object>> getLearningStatistics() {
        Long userId = UserContextUtil.getCurrentUserId();
        Map<String, Object> stats = learningAnalysisService.getLearningStatistics(userId);
        return Result.success(stats);
    }

    @GetMapping("/knowledge-mastery")
    public Result<List<Map<String, Object>>> getKnowledgeMastery() {
        Long userId = UserContextUtil.getCurrentUserId();
        List<Map<String, Object>> mastery = learningAnalysisService.getKnowledgeMastery(userId);
        return Result.success(mastery);
    }

    @GetMapping("/suggestions")
    public Result<List<String>> getLearningSuggestions() {
        Long userId = UserContextUtil.getCurrentUserId();
        List<String> suggestions = learningAnalysisService.getLearningSuggestions(userId);
        return Result.success(suggestions);
    }

    @GetMapping("/goals")
    public Result<List<LearningGoal>> getLearningGoals() {
        Long userId = UserContextUtil.getCurrentUserId();
        LambdaQueryWrapper<LearningGoal> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(LearningGoal::getUserId, userId).orderByDesc(LearningGoal::getCreateTime);
        return Result.success(learningGoalMapper.selectList(wrapper));
    }

    @PostMapping("/goals")
    public Result<LearningGoal> createLearningGoal(@RequestBody LearningGoal goal) {
        Long userId = UserContextUtil.getCurrentUserId();
        goal.setUserId(userId);
        goal.setStatus(0);
        learningGoalMapper.insert(goal);
        return Result.success(goal);
    }

    @PutMapping("/goals/{id}")
    public Result<LearningGoal> updateLearningGoal(@PathVariable Long id, @RequestBody LearningGoal goal) {
        goal.setId(id);
        learningGoalMapper.updateById(goal);
        return Result.success(goal);
    }

    @DeleteMapping("/goals/{id}")
    public Result<Void> deleteLearningGoal(@PathVariable Long id) {
        learningGoalMapper.deleteById(id);
        return Result.success();
    }

    @GetMapping("/habit")
    public Result<LearningHabit> getLearningHabit() {
        Long userId = UserContextUtil.getCurrentUserId();
        LambdaQueryWrapper<LearningHabit> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(LearningHabit::getUserId, userId);
        return Result.success(learningHabitMapper.selectOne(wrapper));
    }

    @PostMapping("/habit")
    public Result<LearningHabit> createOrUpdateLearningHabit(@RequestBody LearningHabit habit) {
        Long userId = UserContextUtil.getCurrentUserId();
        habit.setUserId(userId);
        LambdaQueryWrapper<LearningHabit> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(LearningHabit::getUserId, userId);
        LearningHabit existing = learningHabitMapper.selectOne(wrapper);
        if (existing != null) {
            habit.setId(existing.getId());
            learningHabitMapper.updateById(habit);
        } else {
            learningHabitMapper.insert(habit);
        }
        return Result.success(habit);
    }

    @GetMapping("/progress")
    public Result<List<LearningProgress>> getLearningProgress() {
        Long userId = UserContextUtil.getCurrentUserId();
        LambdaQueryWrapper<LearningProgress> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(LearningProgress::getUserId, userId).orderByDesc(LearningProgress::getLastLearnAt);
        return Result.success(learningProgressMapper.selectList(wrapper));
    }

    @GetMapping("/progress/course/{courseId}")
    public Result<List<LearningProgress>> getProgressByCourse(@PathVariable Long courseId) {
        Long userId = UserContextUtil.getCurrentUserId();
        LambdaQueryWrapper<LearningProgress> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(LearningProgress::getUserId, userId).eq(LearningProgress::getCourseId, courseId);
        return Result.success(learningProgressMapper.selectList(wrapper));
    }

    @GetMapping("/records")
    public Result<List<LearningRecord>> getLearningRecords() {
        Long userId = UserContextUtil.getCurrentUserId();
        LambdaQueryWrapper<LearningRecord> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(LearningRecord::getUserId, userId).orderByDesc(LearningRecord::getCreateTime);
        return Result.success(learningRecordMapper.selectList(wrapper));
    }

    @GetMapping("/paths")
    public Result<List<LearningPath>> getLearningPaths() {
        Long userId = UserContextUtil.getCurrentUserId();
        LambdaQueryWrapper<LearningPath> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(LearningPath::getUserId, userId).orderByDesc(LearningPath::getCreateTime);
        return Result.success(learningPathMapper.selectList(wrapper));
    }

    @PostMapping("/paths")
    public Result<LearningPath> createLearningPath(@RequestBody LearningPath path) {
        Long userId = UserContextUtil.getCurrentUserId();
        path.setUserId(userId);
        path.setStatus(0);
        learningPathMapper.insert(path);
        return Result.success(path);
    }

    @GetMapping("/paths/{pathId}/nodes")
    public Result<List<LearningPathNode>> getPathNodes(@PathVariable Long pathId) {
        LambdaQueryWrapper<LearningPathNode> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(LearningPathNode::getPathId, pathId).orderByAsc(LearningPathNode::getSortOrder);
        return Result.success(learningPathNodeMapper.selectList(wrapper));
    }

    @GetMapping("/paths/{pathId}/progress")
    public Result<List<LearningPathProgress>> getPathProgress(@PathVariable Long pathId) {
        Long userId = UserContextUtil.getCurrentUserId();
        LambdaQueryWrapper<LearningPathProgress> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(LearningPathProgress::getPathId, pathId).eq(LearningPathProgress::getUserId, userId);
        return Result.success(learningPathProgressMapper.selectList(wrapper));
    }

    @GetMapping("/warnings")
    public Result<List<LearningWarning>> getLearningWarnings() {
        Long userId = UserContextUtil.getCurrentUserId();
        LambdaQueryWrapper<LearningWarning> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(LearningWarning::getUserId, userId).orderByDesc(LearningWarning::getCreateTime);
        return Result.success(learningWarningMapper.selectList(wrapper));
    }

    @PutMapping("/warnings/{id}/handle")
    public Result<LearningWarning> handleWarning(@PathVariable Long id) {
        LearningWarning warning = learningWarningMapper.selectById(id);
        if (warning != null) {
            warning.setIsHandled(1);
            warning.setHandledAt(java.time.LocalDateTime.now());
            learningWarningMapper.updateById(warning);
        }
        return Result.success(warning);
    }
}
