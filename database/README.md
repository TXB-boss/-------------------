# 数据库说明文档

## 数据库概述

本系统使用 MySQL 8.0+ 数据库，数据库名称为 `student_center`，主要包含 13 个功能模块的数据表。

## 数据库初始化

### 方式一：命令行执行

```bash
mysql -u root -p < database/init.sql
```

### 方式二：图形化工具

1. 打开 MySQL Workbench、Navicat 或其他图形化工具
2. 连接到 MySQL 服务器
3. 执行 `database/init.sql` 文件

## 数据库表结构

### 1. 用户认证模块

| 表名 | 说明 |
|------|------|
| `student_user` | 学生用户表 |
| `announcement` | 系统公告表 |
| `announcement_read` | 公告已读记录表 |

### 2. 课程学习模块

| 表名 | 说明 |
|------|------|
| `course` | 课程表 |
| `course_enrollment` | 学生选课表 |
| `chapter` | 章节表 |
| `section` | 小节/课时表 |
| `knowledge_point` | 知识点表 |
| `learning_progress` | 学习进度表 |
| `learning_record` | 学习记录表 |

### 3. 作业模块

| 表名 | 说明 |
|------|------|
| `homework` | 作业表 |
| `homework_question` | 作业题目表 |
| `homework_submission` | 作业提交表 |
| `homework_answer` | 作业答案表 |
| `wrong_question` | 错题本表 |

### 4. 考试模块

| 表名 | 说明 |
|------|------|
| `exam` | 考试表 |
| `exam_paper` | 试卷表 |
| `exam_question` | 考试题目表 |
| `exam_record` | 考试记录表 |
| `exam_answer` | 考试答案表 |
| `exam_action_log` | 考试操作日志表 |

### 5. 成绩模块

| 表名 | 说明 |
|------|------|
| `score` | 成绩表 |
| `score_statistics` | 成绩统计表 |
| `score_appeal` | 成绩申诉表 |

### 6. 笔记模块

| 表名 | 说明 |
|------|------|
| `note` | 笔记表 |
| `note_tag` | 笔记标签表 |
| `note_tag_relation` | 笔记标签关联表 |
| `note_history` | 笔记历史版本表 |

### 7. 资源中心模块

| 表名 | 说明 |
|------|------|
| `resource_category` | 资源分类表 |
| `resource` | 资源表 |
| `resource_favorite` | 资源收藏表 |
| `resource_history` | 资源浏览历史表 |

### 8. 互动中心模块

| 表名 | 说明 |
|------|------|
| `comment` | 课程评论表 |
| `comment_like` | 评论点赞表 |
| `question` | 问题表(师生答疑) |
| `answer` | 答案表 |
| `message` | 消息通知表 |
| `forum_post` | 讨论区帖子表 |
| `forum_reply` | 讨论区回复表 |

### 9. 问题中心模块

| 表名 | 说明 |
|------|------|
| `question_category` | 问题分类表 |
| `faq` | 常见问题表 |

### 10. 实验模块

| 表名 | 说明 |
|------|------|
| `experiment` | 实验表 |
| `experiment_record` | 实验记录表 |

### 11. 实训模块

| 表名 | 说明 |
|------|------|
| `training` | 实训表 |
| `team` | 团队表 |
| `team_member` | 团队成员表 |
| `training_progress` | 实训进度表 |
| `training_document` | 实训文档表 |
| `training_submission` | 实训成果表 |

### 12. 学习分析模块

| 表名 | 说明 |
|------|------|
| `learning_behavior` | 学习行为表 |
| `knowledge_mastery` | 知识点掌握表 |

### 13. 智能推荐模块

| 表名 | 说明 |
|------|------|
| `learning_warning` | 学习预警表 |

## 测试账号

脚本中已预置了 3 个测试学生账号，密码均为 `123456`：

| 学号 | 用户名 | 姓名 | 学院 | 专业 | 班级 |
|------|--------|------|------|------|------|
| 2024001 | student1 | 张三 | 计算机学院 | 软件工程 | 计科1班 |
| 2024002 | student2 | 李四 | 计算机学院 | 软件工程 | 计科1班 |
| 2024003 | student3 | 王五 | 计算机学院 | 计算机科学 | 计科2班 |

## 注意事项

1. 确保 MySQL 版本为 8.0 或更高
2. 默认字符集为 `utf8mb4`，支持存储 emoji 等特殊字符
3. 所有表都使用 `InnoDB` 引擎，支持事务和外键
4. 密码使用 BCrypt 加密存储
5. 部分表使用 `is_deleted` 字段实现逻辑删除
6. JSON 类型字段用于存储结构化数据，需要 MySQL 5.7+ 支持

## 数据库配置

在项目的配置文件中配置数据库连接：

```yaml
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/student_center?useUnicode=true&characterEncoding=utf8&serverTimezone=Asia/Shanghai
    username: root
    password: your_password
    driver-class-name: com.mysql.cj.jdbc.Driver
```
