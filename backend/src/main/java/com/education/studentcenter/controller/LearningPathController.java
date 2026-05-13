package com.education.studentcenter.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.education.studentcenter.common.Result;
import com.education.studentcenter.entity.*;
import com.education.studentcenter.service.*;
import com.education.studentcenter.util.UserContextUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/learning-path")
@RequiredArgsConstructor
public class LearningPathController {

    private final LearningPathService learningPathService;
    private final LearningHabitService learningHabitService;
    private final LearningGoalService learningGoalService;
    private final LearningPathNodeService learningPathNodeService;
    private final LearningPathProgressService learningPathProgressService;

    @GetMapping("/habits")
    public Result<LearningHabit> getLearningHabit() {
        Long userId = UserContextUtil.getCurrentUserId();
        LearningHabit habit = learningHabitService.getOne(
            new LambdaQueryWrapper<LearningHabit>()
                .eq(LearningHabit::getUserId, userId)
        );
        return Result.success(habit);
    }

    @PostMapping("/habits")
    public Result<LearningHabit> saveLearningHabit(@RequestBody LearningHabit habit) {
        Long userId = UserContextUtil.getCurrentUserId();
        habit.setUserId(userId);
        learningHabitService.saveOrUpdate(habit);
        return Result.success(habit);
    }

    @GetMapping("/goals")
    public Result<List<LearningGoal>> getLearningGoals() {
        Long userId = UserContextUtil.getCurrentUserId();
        List<LearningGoal> goals = learningGoalService.list(
            new LambdaQueryWrapper<LearningGoal>()
                .eq(LearningGoal::getUserId, userId)
                .orderByDesc(LearningGoal::getCreateTime)
        );
        return Result.success(goals);
    }

    @PostMapping("/goals")
    public Result<LearningGoal> createLearningGoal(@RequestBody LearningGoal goal) {
        Long userId = UserContextUtil.getCurrentUserId();
        goal.setUserId(userId);
        learningGoalService.save(goal);
        return Result.success(goal);
    }

    @PutMapping("/goals/{id}")
    public Result<LearningGoal> updateLearningGoal(@PathVariable Long id, @RequestBody LearningGoal goal) {
        Long userId = UserContextUtil.getCurrentUserId();
        LearningGoal existingGoal = learningGoalService.getById(id);
        if (existingGoal == null || !existingGoal.getUserId().equals(userId)) {
            return Result.error("目标不存在");
        }
        goal.setId(id);
        goal.setUserId(userId);
        learningGoalService.updateById(goal);
        return Result.success(goal);
    }

    @DeleteMapping("/goals/{id}")
    public Result<Void> deleteLearningGoal(@PathVariable Long id) {
        Long userId = UserContextUtil.getCurrentUserId();
        LearningGoal existingGoal = learningGoalService.getById(id);
        if (existingGoal == null || !existingGoal.getUserId().equals(userId)) {
            return Result.error("目标不存在");
        }
        learningGoalService.removeById(id);
        return Result.success();
    }

    @GetMapping("")
    public Result<List<LearningPath>> getLearningPaths() {
        Long userId = UserContextUtil.getCurrentUserId();
        List<LearningPath> paths = learningPathService.list(
            new LambdaQueryWrapper<LearningPath>()
                .eq(LearningPath::getUserId, userId)
                .orderByDesc(LearningPath::getCreateTime)
        );
        return Result.success(paths);
    }

    @GetMapping("/{id}")
    public Result<LearningPath> getLearningPath(@PathVariable Long id) {
        LearningPath path = learningPathService.getById(id);
        return Result.success(path);
    }

    @PostMapping("/generate")
    @Transactional
    public Result<LearningPath> generateLearningPath(@RequestBody LearningPath path) {
        Long userId = UserContextUtil.getCurrentUserId();
        path.setUserId(userId);
        path.setStatus(1);
        path.setTotalNodes(0);
        path.setCompletedNodes(0);
        
        // 保存学习路径
        learningPathService.save(path);
        
        // 根据课程智能生成学习节点
        generateLearningNodes(path);
        
        return Result.success(path);
    }
    
    /**
     * 根据课程ID智能生成学习节点
     */
    private void generateLearningNodes(LearningPath path) {
        List<LearningPathNode> nodes = new ArrayList<>();
        Long courseId = path.getCourseId();
        
        if (courseId == null) {
            return;
        }
        
        // 根据不同课程生成不同的学习节点
        if (courseId == 1) {
            // Java程序设计基础
            nodes.add(createNode(path.getId(), "chapter", 1L, "Java基础语法", "学习Java基本语法、变量和数据类型", 60, 1, path.getStartDate(), true));
            nodes.add(createNode(path.getId(), "chapter", 2L, "面向对象编程", "学习类、对象、继承和多态", 90, 2, null, true));
            nodes.add(createNode(path.getId(), "exercise", null, "面向对象练习", "完成面向对象相关的练习题", 45, 2, null, false));
            nodes.add(createNode(path.getId(), "chapter", 3L, "集合框架", "学习Java集合框架的使用", 90, 2, null, true));
            nodes.add(createNode(path.getId(), "chapter", 4L, "异常处理", "学习Java异常处理机制", 60, 2, null, false));
            nodes.add(createNode(path.getId(), "review", null, "综合复习", "复习所有知识点，做模拟题", 120, 3, path.getEndDate(), true));
        } else if (courseId == 2) {
            // 数据结构与算法
            nodes.add(createNode(path.getId(), "chapter", 1L, "数组与链表", "学习数组和链表的基本概念和操作", 60, 1, path.getStartDate(), true));
            nodes.add(createNode(path.getId(), "chapter", 2L, "栈与队列", "学习栈和队列的实现和应用", 90, 2, null, true));
            nodes.add(createNode(path.getId(), "exercise", null, "栈队列练习", "完成栈与队列相关的练习题", 45, 2, null, false));
            nodes.add(createNode(path.getId(), "chapter", 3L, "树与二叉树", "学习树和二叉树的结构和遍历", 90, 2, null, true));
            nodes.add(createNode(path.getId(), "chapter", 4L, "排序算法", "学习常用的排序算法", 60, 2, null, false));
            nodes.add(createNode(path.getId(), "chapter", 5L, "图论基础", "学习图的基本概念和算法", 120, 3, path.getEndDate(), true));
        } else if (courseId == 3) {
            // 数据库原理
            nodes.add(createNode(path.getId(), "chapter", 1L, "数据库基础", "学习数据库基本概念和SQL", 60, 1, path.getStartDate(), true));
            nodes.add(createNode(path.getId(), "chapter", 2L, "关系模型", "学习关系数据库模型", 90, 2, null, true));
            nodes.add(createNode(path.getId(), "exercise", null, "SQL练习", "完成SQL相关的练习题", 45, 2, null, false));
            nodes.add(createNode(path.getId(), "chapter", 3L, "数据库设计", "学习数据库设计规范", 90, 2, null, true));
            nodes.add(createNode(path.getId(), "chapter", 4L, "索引优化", "学习索引原理和优化", 60, 2, null, false));
            nodes.add(createNode(path.getId(), "review", null, "综合复习", "复习所有知识点", 120, 3, path.getEndDate(), true));
        }
        
        // 批量保存节点
        if (!nodes.isEmpty()) {
            for (int i = 0; i < nodes.size(); i++) {
                nodes.get(i).setSortOrder(i + 1);
            }
            learningPathNodeService.saveBatch(nodes);
            
            // 更新学习路径的节点总数
            path.setTotalNodes(nodes.size());
            learningPathService.updateById(path);
        }
    }
    
    /**
     * 创建学习节点
     */
    private LearningPathNode createNode(Long pathId, String nodeType, Long relatedId, String title, 
                                       String description, Integer duration, Integer difficulty, 
                                       java.time.LocalDate plannedDate, Boolean isKeyPoint) {
        LearningPathNode node = new LearningPathNode();
        node.setPathId(pathId);
        node.setParentNodeId(0L);
        node.setNodeType(nodeType);
        node.setRelatedId(relatedId);
        node.setTitle(title);
        node.setDescription(description);
        node.setEstimatedDuration(duration);
        node.setDifficulty(difficulty);
        node.setSortOrder(0);
        node.setPlannedDate(plannedDate);
        node.setIsKeyPoint(isKeyPoint ? 1 : 0);
        return node;
    }

    @PutMapping("/{id}")
    public Result<LearningPath> updateLearningPath(@PathVariable Long id, @RequestBody LearningPath path) {
        Long userId = UserContextUtil.getCurrentUserId();
        LearningPath existingPath = learningPathService.getById(id);
        if (existingPath == null || !existingPath.getUserId().equals(userId)) {
            return Result.error("学习路径不存在");
        }
        path.setId(id);
        path.setUserId(userId);
        learningPathService.updateById(path);
        return Result.success(path);
    }

    @PutMapping("/{id}/adjust")
    public Result<LearningPath> adjustLearningPath(@PathVariable Long id, @RequestBody LearningPath path) {
        Long userId = UserContextUtil.getCurrentUserId();
        LearningPath existingPath = learningPathService.getById(id);
        if (existingPath == null || !existingPath.getUserId().equals(userId)) {
            return Result.error("学习路径不存在");
        }
        path.setId(id);
        path.setUserId(userId);
        learningPathService.updateById(path);
        return Result.success(path);
    }

    @DeleteMapping("/{id}")
    @Transactional
    public Result<Void> deleteLearningPath(@PathVariable Long id) {
        Long userId = UserContextUtil.getCurrentUserId();
        LearningPath existingPath = learningPathService.getById(id);
        if (existingPath == null || !existingPath.getUserId().equals(userId)) {
            return Result.error("学习路径不存在");
        }
        learningPathNodeService.remove(new LambdaQueryWrapper<LearningPathNode>().eq(LearningPathNode::getPathId, id));
        learningPathProgressService.remove(new LambdaQueryWrapper<LearningPathProgress>().eq(LearningPathProgress::getPathId, id));
        learningPathService.removeById(id);
        return Result.success();
    }

    @GetMapping("/{id}/nodes")
    public Result<List<LearningPathNode>> getLearningPathNodes(@PathVariable Long id) {
        List<LearningPathNode> nodes = learningPathNodeService.list(
            new LambdaQueryWrapper<LearningPathNode>()
                .eq(LearningPathNode::getPathId, id)
                .orderByAsc(LearningPathNode::getSortOrder)
        );
        return Result.success(nodes);
    }

    @PostMapping("/{id}/nodes")
    public Result<LearningPathNode> addPathNode(@PathVariable Long id, @RequestBody LearningPathNode node) {
        node.setPathId(id);
        learningPathNodeService.save(node);
        LearningPath path = learningPathService.getById(id);
        if (path != null) {
            path.setTotalNodes(path.getTotalNodes() + 1);
            learningPathService.updateById(path);
        }
        return Result.success(node);
    }

    @PutMapping("/nodes/{nodeId}")
    public Result<LearningPathNode> updatePathNode(@PathVariable Long nodeId, @RequestBody LearningPathNode node) {
        node.setId(nodeId);
        learningPathNodeService.updateById(node);
        return Result.success(node);
    }

    @DeleteMapping("/nodes/{nodeId}")
    @Transactional
    public Result<Void> deletePathNode(@PathVariable Long nodeId) {
        LearningPathNode node = learningPathNodeService.getById(nodeId);
        if (node != null) {
            learningPathProgressService.remove(new LambdaQueryWrapper<LearningPathProgress>().eq(LearningPathProgress::getNodeId, nodeId));
            learningPathNodeService.removeById(nodeId);
            LearningPath path = learningPathService.getById(node.getPathId());
            if (path != null) {
                path.setTotalNodes(Math.max(0, path.getTotalNodes() - 1));
                long completedCount = learningPathProgressService.count(
                    new LambdaQueryWrapper<LearningPathProgress>()
                        .eq(LearningPathProgress::getPathId, path.getId())
                        .eq(LearningPathProgress::getStatus, 2)
                );
                path.setCompletedNodes((int) completedCount);
                learningPathService.updateById(path);
            }
        }
        return Result.success();
    }

    @GetMapping("/{id}/progress")
    public Result<List<LearningPathProgress>> getPathProgress(@PathVariable Long id) {
        Long userId = UserContextUtil.getCurrentUserId();
        List<LearningPathProgress> progressList = learningPathProgressService.list(
            new LambdaQueryWrapper<LearningPathProgress>()
                .eq(LearningPathProgress::getPathId, id)
                .eq(LearningPathProgress::getUserId, userId)
        );
        return Result.success(progressList);
    }

    @PostMapping("/{id}/complete")
    @Transactional
    public Result<Void> completePathNode(@PathVariable Long id, @RequestBody LearningPathProgress progress) {
        Long userId = UserContextUtil.getCurrentUserId();
        progress.setUserId(userId);
        progress.setPathId(id);
        progress.setStatus(2);
        if (progress.getStartTime() == null) {
            progress.setStartTime(LocalDateTime.now());
        }
        progress.setCompleteTime(LocalDateTime.now());
        
        LearningPathProgress existingProgress = learningPathProgressService.getOne(
            new LambdaQueryWrapper<LearningPathProgress>()
                .eq(LearningPathProgress::getPathId, id)
                .eq(LearningPathProgress::getNodeId, progress.getNodeId())
                .eq(LearningPathProgress::getUserId, userId)
        );
        
        if (existingProgress != null) {
            progress.setId(existingProgress.getId());
            learningPathProgressService.updateById(progress);
        } else {
            learningPathProgressService.save(progress);
        }
        
        LearningPath path = learningPathService.getById(id);
        if (path != null) {
            long completedCount = learningPathProgressService.count(
                new LambdaQueryWrapper<LearningPathProgress>()
                    .eq(LearningPathProgress::getPathId, id)
                    .eq(LearningPathProgress::getUserId, userId)
                    .eq(LearningPathProgress::getStatus, 2)
            );
            path.setCompletedNodes((int) completedCount);
            if (path.getCompletedNodes() >= path.getTotalNodes() && path.getTotalNodes() > 0) {
                path.setStatus(2);
            }
            learningPathService.updateById(path);
        }
        
        return Result.success();
    }
}
