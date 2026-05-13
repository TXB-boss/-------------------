-- =============================================
-- 完整测试数据文件
-- 功能：包含所有表的测试数据
-- 生成时间：2026-05-12
-- =============================================

-- 设置字符集
SET NAMES utf8mb4;
USE student_center;
SET FOREIGN_KEY_CHECKS = 0;

-- =============================================
-- 第一部分：清除现有数据（按依赖关系倒序）
-- =============================================

-- 清除学习分析模块数据
DELETE FROM `learning_path_progress`;
DELETE FROM `learning_path_node`;
DELETE FROM `learning_path`;
DELETE FROM `learning_goal`;
DELETE FROM `learning_habit`;
DELETE FROM `learning_record`;
DELETE FROM `learning_progress`;
DELETE FROM `learning_behavior`;
DELETE FROM `learning_profile`;
DELETE FROM `learning_warning`;

-- 清除推荐模块数据
DELETE FROM `recommendation`;
DELETE FROM `user_preference`;

-- 清除资源中心数据
DELETE FROM `resource_history`;
DELETE FROM `resource_favorite`;
DELETE FROM `resource`;
DELETE FROM `resource_category`;
DELETE FROM `knowledge_mastery`;
DELETE FROM `knowledge_point`;

-- 清除笔记数据
DELETE FROM `note_tag_relation`;
DELETE FROM `note_tag`;
DELETE FROM `note_history`;
DELETE FROM `note`;

-- 清除问题中心数据
DELETE FROM `problem`;
DELETE FROM `faq`;
DELETE FROM `question_category`;

-- 清除互动中心数据
DELETE FROM `forum_reply`;
DELETE FROM `forum_post`;
DELETE FROM `comment_like`;
DELETE FROM `comment`;
DELETE FROM `message`;

-- 清除分组协作数据
DELETE FROM `group_peer_review_item`;
DELETE FROM `group_peer_review`;
DELETE FROM `group_collaborative_note`;
DELETE FROM `group_shared_resource`;
DELETE FROM `group_announcement`;
DELETE FROM `group_discussion_reply`;
DELETE FROM `group_discussion`;
DELETE FROM `group_task`;
DELETE FROM `study_group_member`;
DELETE FROM `study_group`;

-- 清除实训数据
DELETE FROM `training_submission`;
DELETE FROM `training_progress`;
DELETE FROM `training_document`;
DELETE FROM `team_member`;
DELETE FROM `team`;
DELETE FROM `training`;

-- 清除实验数据
DELETE FROM `experiment_task`;
DELETE FROM `experiment_record`;
DELETE FROM `experiment`;

-- 清除作业数据
DELETE FROM `homework_answer`;
DELETE FROM `homework_question`;
DELETE FROM `homework_submission`;
DELETE FROM `homework`;

-- 清除考试数据
DELETE FROM `exam_answer`;
DELETE FROM `exam_question`;
DELETE FROM `exam_paper`;
DELETE FROM `exam_record`;
DELETE FROM `exam`;
DELETE FROM `exam_action_log`;

-- 清除成绩数据
DELETE FROM `score_appeal`;
DELETE FROM `score_statistics`;
DELETE FROM `score`;

-- 清除提交数据
DELETE FROM `submission_answer`;
DELETE FROM `submission_record`;

-- 清除错题数据
DELETE FROM `wrong_question`;

-- 清除问答数据
DELETE FROM `answer`;
DELETE FROM `question`;

-- 清除章节小节数据
DELETE FROM `section`;
DELETE FROM `chapter`;

-- 清除公告数据
DELETE FROM `announcement_read`;
DELETE FROM `announcement`;

-- 清除选课数据
DELETE FROM `course_enrollment`;

-- 清除课程数据
DELETE FROM `course`;

-- 清除用户数据
DELETE FROM `student_user`;

-- 清除日志数据
DELETE FROM `action_log`;
DELETE FROM `content_history`;

-- =============================================
-- 第二部分：添加基础数据
-- =============================================

-- 添加用户数据
INSERT INTO `student_user` (`student_no`, `username`, `password`, `real_name`, `phone`, `email`, `avatar`, `gender`, `birthday`, `college`, `major`, `grade`, `clazz`, `status`, `deleted`, `create_time`, `update_time`, `last_login_time`) VALUES
('2024001', 'zhangsan', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH', '张三', '13800138001', 'zhangsan@example.com', NULL, 1, '2002-05-15', '计算机学院', '软件工程', '2024级', '软工1班', 1, 0, NOW(), NOW(), NOW()),
('2024002', 'lisi', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH', '李四', '13800138002', 'lisi@example.com', NULL, 1, '2002-08-20', '计算机学院', '计算机科学', '2024级', '计科1班', 1, 0, NOW(), NOW(), NOW()),
('2024003', 'wangwu', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH', '王五', '13800138003', 'wangwu@example.com', NULL, 2, '2003-01-10', '计算机学院', '软件工程', '2024级', '软工1班', 1, 0, NOW(), NOW(), NOW()),
('2024004', 'zhaoliu', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH', '赵六', '13800138004', 'zhaoliu@example.com', NULL, 1, '2002-12-05', '计算机学院', '网络工程', '2024级', '网工1班', 1, 0, NOW(), NOW(), NOW());

-- 添加课程数据
INSERT INTO `course` (`course_code`, `name`, `description`, `cover_url`, `teacher_id`, `teacher_name`, `credit`, `total_hours`, `semester`, `status`, `deleted`, `create_time`, `update_time`) VALUES
('CS101', 'Java程序设计基础', '从零开始学习Java编程语言，掌握基础语法和核心概念', NULL, 1001, '张老师', 4.0, 64, '2024-2025第一学期', 1, 0, NOW(), NOW()),
('CS102', '数据结构与算法', '学习常用数据结构和算法，提升编程能力', NULL, 1002, '李老师', 4.5, 72, '2024-2025第一学期', 1, 0, NOW(), NOW()),
('CS103', '数据库原理', '系统讲解数据库原理、SQL语言、关系数据库设计', NULL, 1003, '王老师', 4.0, 64, '2024-2025第一学期', 1, 0, NOW(), NOW());

-- 添加选课数据
INSERT INTO `course_enrollment` (`course_id`, `user_id`, `is_favorite`, `enroll_time`, `status`) VALUES
(1, 1, 1, NOW(), 1),
(1, 2, 1, NOW(), 1),
(1, 3, 0, NOW(), 1),
(2, 1, 1, NOW(), 1),
(2, 4, 0, NOW(), 1);

-- 添加章节数据
INSERT INTO `chapter` (`course_id`, `parent_id`, `title`, `description`, `sort_order`, `deleted`, `create_time`, `update_time`) VALUES
(1, 0, 'Java基础入门', 'Java语言概述、开发环境搭建', 1, 0, NOW(), NOW()),
(1, 0, '面向对象编程', '类、对象、继承、多态', 2, 0, NOW(), NOW()),
(1, 0, '集合框架', 'List、Set、Map等集合类', 3, 0, NOW(), NOW());

-- 添加小节数据
INSERT INTO `section` (`chapter_id`, `course_id`, `title`, `description`, `sort_order`, `duration`, `resource_type`, `resource_url`, `is_free`, `deleted`, `create_time`, `update_time`) VALUES
(1, 1, 'Java简介与环境搭建', '了解Java历史，安装JDK，配置环境变量', 1, 60, 'video', 'https://example.com/video1.mp4', 1, 0, NOW(), NOW()),
(1, 1, '第一个Java程序', '编写Hello World程序', 2, 45, 'video', 'https://example.com/video2.mp4', 1, 0, NOW(), NOW()),
(2, 1, '类与对象', '理解类和对象的概念', 1, 90, 'video', 'https://example.com/video3.mp4', 0, 0, NOW(), NOW());

-- =============================================
-- 第三部分：添加知识点数据
-- =============================================

INSERT INTO `knowledge_point` (`parent_id`, `course_id`, `name`, `description`, `difficulty`, `importance`, `sort_order`, `deleted`, `create_time`, `update_time`) VALUES
(0, 1, 'Java基础', 'Java语言基础入门', 1, 5, 1, 0, NOW(), NOW()),
(0, 1, '数据结构', '常见数据结构学习', 2, 4, 2, 0, NOW(), NOW()),
(0, 1, '算法', '算法基础与应用', 3, 5, 3, 0, NOW(), NOW());

SET @kp_java = LAST_INSERT_ID();
SET @kp_ds = @kp_java + 1;
SET @kp_algo = @kp_java + 2;

INSERT INTO `knowledge_point` (`parent_id`, `course_id`, `name`, `description`, `difficulty`, `importance`, `sort_order`, `deleted`, `create_time`, `update_time`) VALUES
(@kp_java, 1, '变量与数据类型', 'Java基本数据类型和变量声明', 1, 5, 1, 0, NOW(), NOW()),
(@kp_java, 1, '控制流程', '条件语句和循环语句', 1, 4, 2, 0, NOW(), NOW()),
(@kp_java, 1, '面向对象', '类、对象、继承、多态', 2, 5, 3, 0, NOW(), NOW()),
(@kp_java, 1, '集合框架', 'List、Map、Set等集合', 2, 4, 4, 0, NOW(), NOW());

-- =============================================
-- 第四部分：添加资源中心数据
-- =============================================

INSERT INTO `resource_category` (`parent_id`, `name`, `description`, `sort_order`, `is_deleted`, `create_time`) VALUES
(0, '教学视频', '各类教学视频资源', 1, 0, NOW()),
(0, '文档资料', 'PDF、Word等文档资料', 2, 0, NOW()),
(0, '习题练习', '习题、测验等练习资料', 3, 0, NOW()),
(0, '课件讲义', '课程PPT和讲义', 4, 0, NOW());

SET @cat_video = LAST_INSERT_ID();
SET @cat_doc = @cat_video + 1;
SET @cat_exercise = @cat_video + 2;
SET @cat_courseware = @cat_video + 3;

INSERT INTO `resource` (`category_id`, `course_id`, `knowledge_point_id`, `title`, `description`, `type`, `file_url`, `file_size`, `file_name`, `cover_url`, `duration`, `view_count`, `download_count`, `uploaded_by`, `is_public`, `deleted`, `create_time`, `update_time`) VALUES
(@cat_video, 1, @kp_java + 1, 'Java变量与数据类型详解', '从零开始学习Java变量声明和8种基本数据类型', 'video', 'https://example.com/resources/java-variables.mp4', 524288000, 'java-variables.mp4', NULL, 3600, 1258, 456, 1001, 1, 0, NOW(), NOW()),
(@cat_video, 1, @kp_java + 2, 'Java控制流程精讲', '详细讲解if-else、switch、for循环、while循环等控制流程语句', 'video', 'https://example.com/resources/java-control-flow.mp4', 485760000, 'java-control-flow.mp4', NULL, 2800, 987, 324, 1001, 1, 0, NOW(), NOW()),
(@cat_doc, 1, @kp_java + 3, 'Java集合框架学习笔记', 'List、Set、Map接口及其实现类的详细笔记', 'document', 'https://example.com/resources/java-collection-notes.pdf', 2097152, 'java-collection-notes.pdf', NULL, NULL, 4567, 2345, 1001, 1, 0, NOW(), NOW());

SET @res_id1 = LAST_INSERT_ID();
SET @res_id2 = @res_id1 + 1;
SET @res_id3 = @res_id1 + 2;

INSERT INTO `resource_favorite` (`user_id`, `resource_id`, `create_time`) VALUES
(1, @res_id1, NOW()),
(1, @res_id3, NOW());

INSERT INTO `resource_history` (`user_id`, `resource_id`, `view_duration`, `last_position`, `create_time`) VALUES
(1, @res_id1, 1800, 2400, NOW()),
(1, @res_id2, 900, 1200, DATE_SUB(NOW(), INTERVAL 1 DAY));

-- =============================================
-- 第五部分：添加笔记数据
-- =============================================

INSERT INTO `note_tag` (`user_id`, `name`, `color`, `sort_order`, `is_deleted`, `create_time`, `update_time`) VALUES
(1, '重要', '#ff4d4f', 1, 0, NOW(), NOW()),
(1, '待复习', '#faad14', 2, 0, NOW(), NOW()),
(1, '已掌握', '#52c41a', 3, 0, NOW(), NOW());

SET @tag1 = LAST_INSERT_ID();
SET @tag2 = @tag1 + 1;
SET @tag3 = @tag1 + 2;

INSERT INTO `note` (`user_id`, `course_id`, `chapter_id`, `section_id`, `knowledge_point_id`, `title`, `content`, `is_top`, `is_public`, `is_favorite`, `view_count`, `like_count`, `deleted`, `create_time`, `update_time`) VALUES
(1, 1, 1, 1, @kp_java + 1, 'Java变量学习笔记', 'Java有8种基本数据类型：byte、short、int、long、float、double、boolean、char', 1, 1, 1, 256, 32, 0, NOW(), NOW()),
(1, 1, 2, 3, @kp_java + 3, '面向对象编程笔记', '封装、继承、多态是面向对象的三大特性', 0, 1, 1, 128, 16, 0, NOW(), NOW());

SET @note1 = LAST_INSERT_ID();
SET @note2 = @note1 + 1;

INSERT INTO `note_tag_relation` (`note_id`, `tag_id`) VALUES
(@note1, @tag1),
(@note1, @tag3),
(@note2, @tag2);

-- =============================================
-- 第六部分：添加作业数据
-- =============================================

INSERT INTO `homework` (`course_id`, `chapter_id`, `title`, `description`, `total_score`, `pass_score`, `start_time`, `end_time`, `allow_late`, `submit_type`, `auto_grade`, `status`, `created_by`, `deleted`, `create_time`, `update_time`) VALUES
(1, 1, 'Java基础测试作业', '测试Java基础知识，包括数据类型、变量、运算符等', 100, 60, NOW(), DATE_ADD(NOW(), INTERVAL 7 DAY), 1, 1, 1, 1, 1001, 0, NOW(), NOW());

SET @hw1 = LAST_INSERT_ID();

INSERT INTO `homework_question` (`homework_id`, `type`, `title`, `options`, `answer`, `analysis`, `score`, `sort_order`, `is_deleted`, `create_time`) VALUES
(@hw1, 1, 'Java中，int类型占用多少个字节？', '["2", "4", "8", "1"]', 'B', 'int是Java中最常用的整数类型，占用4个字节', 20, 1, 0, NOW()),
(@hw1, 3, 'Java中，"=="用于比较对象的内容。', '["正确", "错误"]', 'B', '"=="用于比较对象的引用地址，equals()方法用于比较对象的内容', 20, 3, 0, NOW());

INSERT INTO `homework_submission` (`homework_id`, `user_id`, `status`, `total_score`, `is_late`, `submit_time`, `grade_time`, `graded_by`, `comment`, `deleted`, `create_time`, `update_time`) VALUES
(@hw1, 1, 2, 90, 0, DATE_SUB(NOW(), INTERVAL 1 DAY), DATE_SUB(NOW(), INTERVAL 12 HOUR), 1001, '完成得很好！', 0, DATE_SUB(NOW(), INTERVAL 1 DAY), DATE_SUB(NOW(), INTERVAL 12 HOUR));

SET @sub1 = LAST_INSERT_ID();

INSERT INTO `homework_answer` (`submission_id`, `question_id`, `user_id`, `answer_content`, `score`, `comment`, `is_correct`, `is_marked`, `create_time`, `update_time`) VALUES
(@sub1, 1, 1, 'B', 20, '正确', 1, 1, NOW(), NOW()),
(@sub1, 2, 1, 'B', 20, '正确', 1, 1, NOW(), NOW());

-- =============================================
-- 第七部分：添加考试数据
-- =============================================

INSERT INTO `exam` (`course_id`, `name`, `description`, `type`, `total_score`, `pass_score`, `duration`, `start_time`, `end_time`, `enter_time`, `max_enter_count`, `allow_cheat_screen_count`, `auto_submit`, `show_answer`, `show_score`, `status`, `created_by`, `deleted`, `create_time`, `update_time`) VALUES
(1, 'Java基础小测验', '简短的Java基础测试，包含3道题目', 1, 100, 60, 30, NOW(), DATE_ADD(NOW(), INTERVAL 7 DAY), NOW(), 2, 2, 1, 1, 1, 1, 1001, 0, NOW(), NOW());

SET @exam1 = LAST_INSERT_ID();

INSERT INTO `exam_paper` (`exam_id`, `name`, `total_score`, `total_questions`, `is_random`, `is_deleted`, `create_time`) VALUES
(@exam1, 'Java基础测验试卷', 100, 3, 0, 0, NOW());

SET @paper1 = LAST_INSERT_ID();

INSERT INTO `exam_question` (`paper_id`, `type`, `title`, `options`, `answer`, `analysis`, `score`, `sort_order`, `is_deleted`, `create_time`) VALUES
(@paper1, 1, 'Java中，定义常量使用哪个关键字？', '["final", "static", "const", "var"]', 'A', 'final关键字用于声明常量，一旦赋值后不能修改', 40, 1, 0, NOW()),
(@paper1, 3, 'Java支持多继承。', '["正确", "错误"]', 'B', 'Java只支持单继承，一个类只能直接继承一个父类，但可以实现多个接口', 30, 2, 0, NOW()),
(@paper1, 4, 'Java中，获取数组长度的属性是______。', '[]', 'length', 'Java数组的length属性用于获取数组长度，注意不是方法', 30, 3, 0, NOW());

INSERT INTO `exam_record` (`exam_id`, `user_id`, `paper_id`, `enter_count`, `cheat_screen_count`, `status`, `total_score`, `objective_score`, `subjective_score`, `enter_time`, `submit_time`, `grade_time`, `graded_by`, `comment`, `deleted`, `create_time`, `update_time`) VALUES
(@exam1, 1, @paper1, 1, 0, 3, 95, 70, 25, DATE_SUB(NOW(), INTERVAL 2 DAY), DATE_SUB(NOW(), INTERVAL 2 DAY), DATE_SUB(NOW(), INTERVAL 1 DAY), 1001, '优秀！', 0, DATE_SUB(NOW(), INTERVAL 2 DAY), DATE_SUB(NOW(), INTERVAL 1 DAY));

SET @record1 = LAST_INSERT_ID();

INSERT INTO `exam_answer` (`record_id`, `question_id`, `user_id`, `answer_content`, `score`, `comment`, `is_correct`, `is_marked`, `create_time`, `update_time`) VALUES
(@record1, 1, 1, 'A', 40, '正确', 1, 1, NOW(), NOW()),
(@record1, 2, 1, 'B', 30, '正确', 1, 1, NOW(), NOW()),
(@record1, 3, 1, 'length', 25, '正确', 1, 1, NOW(), NOW());

-- =============================================
-- 第八部分：添加实验数据
-- =============================================

INSERT INTO `experiment` (`course_id`, `name`, `description`, `purpose`, `steps`, `environment`, `requirement`, `template_url`, `total_score`, `start_time`, `end_time`, `status`, `created_by`, `deleted`, `create_time`, `update_time`) VALUES
(1, 'Java基础编程实验', '本实验旨在帮助学生掌握Java编程语言的基础语法', '1. 掌握Java基本数据类型\n2. 学会使用条件语句', '1. 配置Java开发环境\n2. 编写Hello World程序', 'JDK 8+，IntelliJ IDEA', '1. 独立完成所有实验步骤\n2. 代码规范', 'https://example.com/templates/java-basic.docx', 100.00, NOW(), DATE_ADD(NOW(), INTERVAL 14 DAY), 1, 1001, 0, NOW(), NOW());

SET @exp1 = LAST_INSERT_ID();

INSERT INTO `experiment_task` (`experiment_id`, `user_id`, `title`, `description`, `status`, `report_url`, `report_content`, `score`, `comment`, `start_time`, `submit_time`, `grade_time`, `graded_by`, `create_time`, `update_time`) VALUES
(@exp1, 1, 'Java基础编程实验', '完成基础编程练习', 3, 'https://example.com/reports/user1-java.pdf', '# Java基础实验报告\n\n完成情况：良好', 88, '完成得不错！', DATE_SUB(NOW(), INTERVAL 10 DAY), DATE_SUB(NOW(), INTERVAL 7 DAY), DATE_SUB(NOW(), INTERVAL 5 DAY), 1001, DATE_SUB(NOW(), INTERVAL 10 DAY), DATE_SUB(NOW(), INTERVAL 5 DAY)),
(@exp1, 2, 'Java基础编程实验', '进行中', 1, NULL, NULL, NULL, NULL, DATE_SUB(NOW(), INTERVAL 3 DAY), NULL, NULL, NULL, DATE_SUB(NOW(), INTERVAL 3 DAY), NOW());

-- =============================================
-- 第九部分：添加实训数据
-- =============================================

INSERT INTO `training` (`course_id`, `name`, `description`, `tasks`, `period`, `team_min_size`, `team_max_size`, `total_score`, `start_time`, `end_time`, `status`, `created_by`, `deleted`, `create_time`, `update_time`) VALUES
(1, 'Web应用开发实训', '本实训旨在让学生掌握完整的Web应用开发流程', '1. 需求分析与设计\n2. 数据库设计', '4周', 2, 4, 100.00, NOW(), DATE_ADD(NOW(), INTERVAL 28 DAY), 1, 1001, 0, NOW(), NOW());

SET @training1 = LAST_INSERT_ID();

INSERT INTO `team` (`training_id`, `name`, `leader_id`, `description`, `max_size`, `status`, `deleted`, `create_time`, `update_time`) VALUES
(@training1, '创新小组', 1, '专注于创新应用开发的团队', 4, 1, 0, NOW(), NOW());

SET @team1 = LAST_INSERT_ID();

INSERT INTO `team_member` (`team_id`, `user_id`, `role`, `join_time`, `is_deleted`) VALUES
(@team1, 1, 'leader', NOW(), 0),
(@team1, 2, 'member', NOW(), 0);

INSERT INTO `training_document` (`team_id`, `training_id`, `type`, `name`, `file_url`, `file_size`, `description`, `uploaded_by`, `create_time`) VALUES
(@team1, @training1, 'requirement', '需求分析文档.pdf', 'https://example.com/docs/req1.pdf', 1024000, '项目需求分析说明书', 1, NOW());

INSERT INTO `training_progress` (`team_id`, `training_id`, `stage`, `description`, `progress_percent`, `created_by`, `create_time`) VALUES
(@team1, @training1, '需求分析', '已完成需求收集与分析', 20, 1, DATE_SUB(NOW(), INTERVAL 3 DAY));

-- =============================================
-- 第十部分：添加分组协作数据
-- =============================================

INSERT INTO `study_group` (`course_id`, `training_id`, `name`, `description`, `avatar_url`, `creator_id`, `max_size`, `current_size`, `status`, `is_public`, `create_time`, `update_time`) VALUES
(1, NULL, 'Java编程交流小组', '一起学习Java编程，互相帮助', NULL, 1, 10, 3, 1, 1, NOW(), NOW());

SET @sg1 = LAST_INSERT_ID();

INSERT INTO `study_group_member` (`group_id`, `user_id`, `role`, `join_time`, `status`, `is_deleted`) VALUES
(@sg1, 1, 'leader', NOW(), 1, 0),
(@sg1, 2, 'member', NOW(), 1, 0),
(@sg1, 3, 'member', NOW(), 1, 0);

INSERT INTO `group_task` (`group_id`, `creator_id`, `title`, `description`, `due_date`, `status`, `is_deleted`, `create_time`, `update_time`) VALUES
(@sg1, 1, '完成Java基础练习', '完成课本第1-3章的练习题', DATE_ADD(NOW(), INTERVAL 7 DAY), 0, 0, NOW(), NOW());

INSERT INTO `group_discussion` (`group_id`, `creator_id`, `title`, `content`, `is_deleted`, `create_time`, `update_time`) VALUES
(@sg1, 1, 'Java中的抽象类和接口有什么区别？', '在学习Java面向对象编程时，遇到了抽象类和接口，不太清楚它们的具体区别', 0, NOW(), NOW());

SET @gd1 = LAST_INSERT_ID();

INSERT INTO `group_discussion_reply` (`discussion_id`, `user_id`, `content`, `is_deleted`, `create_time`) VALUES
(@gd1, 2, '抽象类可以有构造方法，接口不行；抽象类可以有普通方法，接口只能有抽象方法（Java 8之前）', 0, NOW());

INSERT INTO `group_announcement` (`group_id`, `creator_id`, `title`, `content`, `is_top`, `is_deleted`, `create_time`, `update_time`) VALUES
(@sg1, 1, '小组第一次线上会议通知', '本周六晚上8点，我们将进行第一次线上会议', 1, 0, NOW(), NOW());

INSERT INTO `group_shared_resource` (`group_id`, `uploader_id`, `title`, `file_url`, `file_size`, `is_deleted`, `create_time`) VALUES
(@sg1, 1, 'Java基础教程.pdf', 'https://example.com/resources/java-basic-tutorial.pdf', 2048000, 0, NOW());

INSERT INTO `group_collaborative_note` (`group_id`, `creator_id`, `title`, `content`, `is_deleted`, `create_time`, `update_time`) VALUES
(@sg1, 1, 'Java面向对象编程笔记', '面向对象编程的三大特性：封装、继承、多态...', 0, NOW(), NOW());

-- =============================================
-- 第十一部分：添加互动中心数据
-- =============================================

INSERT INTO `comment` (`course_id`, `user_id`, `content`, `parent_id`, `like_count`, `reply_count`, `rating`) VALUES
(1, 1, '这门课程讲解得非常清晰，老师很有耐心！', NULL, 12, 2, 5),
(1, 2, '课程内容很实用，推荐给大家！', NULL, 8, 0, 4);

INSERT INTO `forum_post` (`course_id`, `user_id`, `title`, `content`, `view_count`, `reply_count`, `is_top`, `is_essence`, `like_count`, `deleted`) VALUES
(1, 1, '【讨论】如何更好地学习这门课程？', '大家好，我是刚加入课程的新同学，想请教一下大家有什么好的学习方法可以分享吗？', 156, 12, 1, 1, 25, 0);

SET @fp1 = LAST_INSERT_ID();

INSERT INTO `forum_reply` (`post_id`, `user_id`, `content`, `parent_id`, `like_count`) VALUES
(@fp1, 2, '我觉得按照课程进度一步步来就好，多做练习！', NULL, 5);

INSERT INTO `message` (`user_id`, `type`, `title`, `content`, `is_read`) VALUES
(1, 1, '作业批改完成', '您提交的Java基础测试作业已经批改完成，得分：90分', 0),
(1, 2, '考试提醒', 'Java基础小测验将在3天后开始，请做好准备！', 0),
(1, 3, '课程更新通知', '第三章内容已更新，请及时查看。', 1);

-- =============================================
-- 第十二部分：添加问题中心数据
-- =============================================

INSERT INTO `question_category` (`parent_id`, `name`, `description`, `sort_order`, `is_deleted`, `create_time`) VALUES
(0, '学习问题', '关于课程学习的相关问题', 1, 0, NOW()),
(0, '技术问题', '关于系统使用和技术的问题', 2, 0, NOW());

SET @qc1 = LAST_INSERT_ID();
SET @qc2 = @qc1 + 1;

INSERT INTO `question_category` (`parent_id`, `name`, `description`, `sort_order`, `is_deleted`, `create_time`) VALUES
(@qc1, '作业问题', '关于作业的疑问', 1, 0, NOW()),
(@qc1, '考试问题', '关于考试的疑问', 2, 0, NOW());

SET @qc_hw = LAST_INSERT_ID();
SET @qc_exam = @qc_hw + 1;

INSERT INTO `faq` (`category_id`, `question`, `answer`, `view_count`, `sort_order`, `is_hot`, `is_deleted`, `create_time`) VALUES
(@qc_hw, '作业提交后可以修改吗？', '在作业截止日期之前，可以修改已提交的作业', 980, 1, 1, 0, NOW()),
(@qc_exam, '考试时间有多长？', '不同考试的时长不同，具体考试时长请查看考试详情页', 1120, 1, 1, 0, NOW());

INSERT INTO `problem` (`user_id`, `category_id`, `title`, `description`, `status`, `priority`, `deleted`, `create_time`, `update_time`) VALUES
(1, @qc_hw, '第三章作业第三题不太理解', '题目是关于数组排序的，看了视频还是不太懂怎么实现', 0, 1, 0, NOW(), NOW());

-- =============================================
-- 第十三部分：添加学习分析数据
-- =============================================

INSERT INTO `learning_profile` (`user_id`, `total_study_hours`, `total_courses`, `completed_courses`, `avg_score`, `strengths`, `weaknesses`, `suggestions`, `create_time`, `update_time`) VALUES
(1, 45.50, 2, 1, 85.50, '逻辑思维强，编程能力突出', '需要加强理论基础学习', '建议多阅读技术文档', NOW(), NOW()),
(2, 25.00, 1, 0, 72.00, '学习积极性高，动手能力强', '时间管理有待提高', '建议制定学习计划', NOW(), NOW());

INSERT INTO `learning_behavior` (`user_id`, `course_id`, `chapter_id`, `section_id`, `behavior_type`, `duration`, `details`, `create_time`) VALUES
(1, 1, 1, 1, 'VIEW', 1800, '观看视频课程', DATE_SUB(NOW(), INTERVAL 1 HOUR)),
(1, 1, 1, 2, 'PRACTICE', 3600, '完成练习题', DATE_SUB(NOW(), INTERVAL 2 HOUR)),
(2, 1, 1, 1, 'VIEW', 2400, '观看视频课程', DATE_SUB(NOW(), INTERVAL 4 HOUR));

INSERT INTO `learning_progress` (`user_id`, `course_id`, `section_id`, `chapter_id`, `status`, `progress_percent`, `watch_duration`, `total_duration`, `last_position`, `last_learn_at`, `completed_at`) VALUES
(1, 1, 1, 1, 2, 100, 1800, 1800, 1800, DATE_SUB(NOW(), INTERVAL 1 HOUR), DATE_SUB(NOW(), INTERVAL 1 HOUR)),
(1, 1, 2, 1, 2, 100, 3600, 3600, 3600, DATE_SUB(NOW(), INTERVAL 2 HOUR), DATE_SUB(NOW(), INTERVAL 2 HOUR)),
(2, 1, 1, 1, 1, 30, 600, 2000, 600, DATE_SUB(NOW(), INTERVAL 5 HOUR), NULL);

INSERT INTO `learning_habit` (`user_id`, `study_time_preference`, `study_style`, `daily_study_duration`, `study_schedule_type`, `is_fragmented`, `preferred_content_type`, `create_time`, `update_time`) VALUES
(1, 'evening', 'practice', 120, 'regular', 0, 'video', NOW(), NOW()),
(2, 'morning', 'reading', 90, 'irregular', 1, 'article', NOW(), NOW());

INSERT INTO `learning_goal` (`user_id`, `course_id`, `goal_type`, `title`, `description`, `target_score`, `target_date`, `priority`, `status`, `create_time`, `update_time`) VALUES
(1, 1, 'course', '完成Java基础课程', '学习完整个Java基础课程并通过考试', 90.00, DATE_ADD(NOW(), INTERVAL 30 DAY), 1, 0, NOW(), NOW()),
(2, 1, 'course', '完成课程学习', '完成Java基础课程学习', 70.00, DATE_ADD(NOW(), INTERVAL 45 DAY), 1, 0, NOW(), NOW());

INSERT INTO `learning_path` (`user_id`, `course_id`, `goal_id`, `title`, `description`, `start_date`, `end_date`, `total_nodes`, `completed_nodes`, `status`, `is_auto_generated`, `create_time`, `update_time`) VALUES
(1, 1, 1, 'Java基础学习路径', '从零基础到掌握Java核心概念', CURDATE(), DATE_ADD(CURDATE(), INTERVAL 30 DAY), 10, 4, 1, 1, NOW(), NOW());

SET @lp1 = LAST_INSERT_ID();

INSERT INTO `learning_path_node` (`path_id`, `parent_node_id`, `node_type`, `related_id`, `title`, `description`, `estimated_duration`, `difficulty`, `sort_order`, `planned_date`, `is_key_point`, `create_time`, `update_time`) VALUES
(@lp1, 0, 'chapter', 1, 'Java基础语法', '学习Java的基本语法', 3600, 1, 1, CURDATE(), 1, NOW(), NOW()),
(@lp1, 1, 'section', 1, '变量与数据类型', '学习Java的变量和数据类型', 1800, 1, 1, CURDATE(), 1, NOW(), NOW());

INSERT INTO `learning_path_progress` (`path_id`, `node_id`, `user_id`, `status`, `actual_duration`, `start_time`, `complete_time`, `mastery_level`, `notes`, `create_time`, `update_time`) VALUES
(@lp1, 2, 1, 2, 1800, DATE_SUB(NOW(), INTERVAL 2 DAY), DATE_SUB(NOW(), INTERVAL 1 DAY), 90, '已掌握', NOW(), NOW());

INSERT INTO `learning_warning` (`user_id`, `course_id`, `type`, `title`, `content`, `level`, `relation_type`, `relation_id`, `is_handled`, `handled_at`, `create_time`) VALUES
(2, 1, 1, '学习进度滞后', '您的学习进度较计划滞后，建议加快学习速度', 2, 'course', 1, 0, NULL, DATE_SUB(NOW(), INTERVAL 1 DAY));

-- =============================================
-- 第十四部分：添加推荐数据
-- =============================================

INSERT INTO `recommendation` (`user_id`, `recommendation_type`, `related_id`, `title`, `description`, `reason`, `priority`, `status`, `create_time`) VALUES
(1, 'COURSE', 1, '推荐课程：Java程序设计基础', '从零开始学习Java编程语言', '基于您的学习历史推荐', 1, 0, NOW()),
(1, 'RESOURCE', @res_id1, '推荐资源：Java变量与数据类型详解', '与您正在学习的内容相关', '内容相关性推荐', 2, 0, NOW()),
(2, 'COURSE', 1, '推荐课程：Java程序设计基础', '从零开始学习Java编程语言', '热门课程推荐', 2, 0, NOW());

INSERT INTO `user_preference` (`user_id`, `target_type`, `target_id`, `preference_type`, `create_time`) VALUES
(1, 'COURSE', 1, 'LIKE', NOW()),
(1, 'RESOURCE', @res_id1, 'FAVORITE', NOW());

-- =============================================
-- 第十五部分：添加成绩数据
-- =============================================

INSERT INTO `score` (`user_id`, `course_id`, `type`, `relation_id`, `relation_name`, `score`, `total_score`, `rank`, `comment`, `semester`, `deleted`, `create_time`, `update_time`) VALUES
(1, 1, 2, @hw1, 'Java基础测试作业', 90.00, 100.00, 1, '优秀！', '2024-2025第一学期', 0, NOW(), NOW()),
(1, 1, 3, @exam1, 'Java基础小测验', 95.00, 100.00, 1, '非常棒！', '2024-2025第一学期', 0, NOW(), NOW()),
(2, 1, 2, @hw1, 'Java基础测试作业', 75.00, 100.00, 3, '还需努力', '2024-2025第一学期', 0, NOW(), NOW());

-- =============================================
-- 第十六部分：添加错题数据
-- =============================================

INSERT INTO `wrong_question` (`user_id`, `question_id`, `question_type`, `homework_id`, `exam_id`, `course_id`, `knowledge_point_id`, `wrong_answer`, `wrong_time`, `wrong_count`, `is_mastered`, `last_retry_time`) VALUES
(2, 1, 'homework', @hw1, NULL, 1, @kp_java + 1, 'A', DATE_SUB(NOW(), INTERVAL 3 DAY), 2, 0, NULL),
(2, 2, 'homework', @hw1, NULL, 1, @kp_java + 2, 'A', DATE_SUB(NOW(), INTERVAL 3 DAY), 1, 0, NULL);

-- =============================================
-- 第十七部分：添加公告数据
-- =============================================

INSERT INTO `announcement` (`title`, `content`, `type`, `priority`, `publisher_id`, `publisher_name`, `start_time`, `end_time`, `deleted`, `create_time`, `update_time`) VALUES
('欢迎加入学生中心', '欢迎大家加入智能化在线教学支持服务平台！', 1, 1, 1001, '管理员', NOW(), DATE_ADD(NOW(), INTERVAL 30 DAY), 0, NOW(), NOW()),
('Java课程学习提醒', 'Java程序设计基础课程的第三章内容已更新，请同学们及时学习。', 2, 0, 1001, '张老师', NOW(), DATE_ADD(NOW(), INTERVAL 7 DAY), 0, NOW(), NOW());

SET @anno1 = LAST_INSERT_ID();
SET @anno2 = @anno1 + 1;

INSERT INTO `announcement_read` (`announcement_id`, `user_id`, `read_at`) VALUES
(@anno1, 1, NOW()),
(@anno1, 2, NOW()),
(@anno2, 1, NOW());

-- =============================================
-- 恢复外键检查
-- =============================================

SET FOREIGN_KEY_CHECKS = 1;

-- =============================================
-- 完成提示
-- =============================================

SELECT '完整测试数据导入完成！' AS message;
SELECT CONCAT('已添加用户：', (SELECT COUNT(*) FROM student_user), ' 人') AS summary;
SELECT CONCAT('已添加课程：', (SELECT COUNT(*) FROM course), ' 门') AS summary;
SELECT CONCAT('已添加作业：', (SELECT COUNT(*) FROM homework), ' 个') AS summary;
SELECT CONCAT('已添加考试：', (SELECT COUNT(*) FROM exam), ' 场') AS summary;
SELECT CONCAT('已添加实验：', (SELECT COUNT(*) FROM experiment), ' 个') AS summary;
SELECT CONCAT('已添加实训：', (SELECT COUNT(*) FROM training), ' 个') AS summary;
