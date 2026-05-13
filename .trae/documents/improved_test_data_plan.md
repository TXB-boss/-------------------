# 改进测试数据SQL文件计划

## 问题分析

现有 `single_user_test_data.sql` 的问题：
1. 硬编码使用 `user_id = 1`，但删除用户后自增ID会变化
2. 使用 `DELETE` 而不是 `TRUNCATE`，自增ID不会重置
3. 没有使用稳定的用户标识（如学号）

## 解决方案

### 核心改进点

1. **使用学号作为稳定标识**：通过学号 `2024001` 查找用户
2. **动态获取用户ID**：插入用户后，使用变量 `@user_id` 存储实际ID
3. **使用 TRUNCATE 重置自增**：清除数据时重置自增ID
4. **所有用户相关数据使用变量**：用 `@user_id` 替代硬编码的 `1`

## 实施步骤

### 1. 数据清除部分改进
- 将 `DELETE FROM student_user` 改为 `TRUNCATE TABLE student_user`
- 对所有有自增ID的表使用 `TRUNCATE`（注意外键依赖顺序）

### 2. 用户插入部分改进
```sql
-- 插入用户
INSERT INTO `student_user` (`student_no`, ...) VALUES ('2024001', ...);

-- 动态获取用户ID（通过学号查找）
SET @user_id = (SELECT id FROM student_user WHERE student_no = '2024001');
```

### 3. 所有用户相关数据改进
将所有硬编码的 `user_id = 1` 改为 `user_id = @user_id`

### 4. 验证部分
添加验证查询，确保数据正确性

## 文件修改

- 创建新文件：`database/improved_test_data.sql`
- 保留原文件作为参考

## 涉及的表（需要使用 @user_id 的表）

- course_enrollment
- note
- note_tag
- note_history
- resource_favorite
- resource_history
- homework_submission
- homework_answer
- exam_record
- exam_answer
- experiment_task
- team（leader_id）
- team_member
- training_document
- training_progress
- study_group（creator_id）
- study_group_member
- group_task
- group_discussion
- group_announcement
- group_shared_resource
- group_collaborative_note
- comment
- forum_post
- message
- problem
- learning_profile
- learning_behavior
- learning_progress
- learning_habit
- learning_goal
- learning_path
- learning_path_progress
- recommendation
- user_preference
- score
- wrong_question
- announcement_read

## 预期效果

1. 每次执行SQL都能正确重置所有数据
2. 用户ID不再依赖硬编码的1
3. 所有数据正确关联到同一个用户
4. 学号作为稳定标识，不受自增ID影响
