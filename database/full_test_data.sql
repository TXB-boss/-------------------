-- =============================================
-- 完整测试数据文件
-- 特点：
-- 1. 使用学号作为稳定标识，不依赖硬编码的user_id=1
-- 2. 所有ID都实时获取，不受自增ID影响
-- 3. 按依赖关系清除旧数据
-- 4. 完全不影响前后端代码
-- =============================================

-- 设置字符集
SET NAMES utf8mb4;
USE student_center;
SET FOREIGN_KEY_CHECKS = 0;

-- =============================================
-- 第一步：通过学号获取用户ID（如果用户已存在）
-- =============================================
SET @user_id = (SELECT id FROM student_user WHERE student_no = '2024001');

-- =============================================
-- 第二步：清空现有数据（按依赖关系倒序）
-- =============================================

-- 学习分析模块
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

-- 推荐模块
DELETE FROM `recommendation`;
DELETE FROM `user_preference`;

-- 资源中心
DELETE FROM `resource_history`;
DELETE FROM `resource_favorite`;
DELETE FROM `resource`;
DELETE FROM `resource_category`;
DELETE FROM `knowledge_mastery`;
DELETE FROM `knowledge_point`;

-- 笔记
DELETE FROM `note_tag_relation`;
DELETE FROM `note_tag`;
DELETE FROM `note_history`;
DELETE FROM `note`;

-- 问题中心
DELETE FROM `problem`;
DELETE FROM `faq`;
DELETE FROM `question_category`;

-- 互动中心
DELETE FROM `forum_reply`;
DELETE FROM `forum_post`;
DELETE FROM `comment_like`;
DELETE FROM `comment`;
DELETE FROM `message`;

-- 分组协作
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

-- 实训
DELETE FROM `training_submission`;
DELETE FROM `training_progress`;
DELETE FROM `training_document`;
DELETE FROM `team_member`;
DELETE FROM `team`;
DELETE FROM `training`;

-- 实验
DELETE FROM `experiment_task`;
DELETE FROM `experiment_record`;
DELETE FROM `experiment`;

-- 作业
DELETE FROM `homework_answer`;
DELETE FROM `homework_question`;
DELETE FROM `homework_submission`;
DELETE FROM `homework`;

-- 考试
DELETE FROM `exam_answer`;
DELETE FROM `exam_question`;
DELETE FROM `exam_paper`;
DELETE FROM `exam_record`;
DELETE FROM `exam`;
DELETE FROM `exam_action_log`;

-- 成绩
DELETE FROM `score_appeal`;
DELETE FROM `score_statistics`;
DELETE FROM `score`;

-- 提交
DELETE FROM `submission_answer`;
DELETE FROM `submission_record`;

-- 错题
DELETE FROM `wrong_question`;

-- 问答
DELETE FROM `answer`;
DELETE FROM `question`;

-- 章节
DELETE FROM `section`;
DELETE FROM `chapter`;

-- 公告
DELETE FROM `announcement_read`;
DELETE FROM `announcement`;

-- 选课
DELETE FROM `course_enrollment`;

-- 课程
DELETE FROM `course`;

-- 用户
DELETE FROM `student_user`;

-- 日志
DELETE FROM `action_log`;
DELETE FROM `content_history`;

SELECT '旧数据已清除' AS message;

-- =============================================
-- 第三步：添加用户并动态获取ID
-- =============================================

-- 添加用户数据（使用学号作为稳定标识）
-- 登录账号：zhangsan / 2024001 / 13800138001
-- 登录密码：Admin@123
INSERT INTO `student_user` (`student_no`, `username`, `password`, `real_name`, `phone`, `email`, `avatar`, `gender`, `birthday`, `college`, `major`, `grade`, `clazz`, `status`, `deleted`, `create_time`, `update_time`, `last_login_time`) VALUES
('2024001', 'zhangsan', 'Admin@123', '张三', '13800138001', 'zhangsan@example.com', NULL, 1, '2002-05-15', '计算机学院', '软件工程', '2024级', '软工1班', 1, 0, NOW(), NOW(), NOW());

-- 关键：通过学号动态获取用户ID（不再依赖硬编码的1）
SET @user_id = (SELECT id FROM student_user WHERE student_no = '2024001');

-- 验证用户ID
SELECT CONCAT('用户ID: ', @user_id, ', 学号: 2024001') AS user_info;

-- =============================================
-- 第四步：添加课程数据
-- =============================================

INSERT INTO `course` (`course_code`, `name`, `description`, `cover_url`, `teacher_id`, `teacher_name`, `credit`, `total_hours`, `semester`, `status`, `deleted`, `create_time`, `update_time`) VALUES
('CS101', 'Java程序设计基础', '从零开始学习Java编程语言，掌握基础语法和核心概念', NULL, 1001, '张老师', 4.0, 64, '2024-2025第一学期', 1, 0, NOW(), NOW()),
('CS102', '数据结构与算法', '学习常用数据结构和算法，提升编程能力', NULL, 1002, '李老师', 4.5, 72, '2024-2025第一学期', 1, 0, NOW(), NOW()),
('CS103', '数据库原理', '系统讲解数据库原理、SQL语言、关系数据库设计', NULL, 1003, '王老师', 4.0, 64, '2024-2025第一学期', 1, 0, NOW(), NOW());

-- 通过课程编码获取课程ID
SET @course1_id = (SELECT id FROM course WHERE course_code = 'CS101');
SET @course2_id = (SELECT id FROM course WHERE course_code = 'CS102');
SET @course3_id = (SELECT id FROM course WHERE course_code = 'CS103');

-- 添加选课数据（使用 @user_id）
INSERT INTO `course_enrollment` (`course_id`, `user_id`, `is_favorite`, `enroll_time`, `status`) VALUES
(@course1_id, @user_id, 1, NOW(), 1),
(@course2_id, @user_id, 1, NOW(), 1),
(@course3_id, @user_id, 0, NOW(), 1);

-- 添加章节数据（Java课程）
INSERT INTO `chapter` (`course_id`, `parent_id`, `title`, `description`, `sort_order`, `deleted`, `create_time`, `update_time`) VALUES
(@course1_id, 0, 'Java基础入门', 'Java语言概述、开发环境搭建', 1, 0, NOW(), NOW()),
(@course1_id, 0, '变量与数据类型', 'Java基本数据类型、变量声明', 2, 0, NOW(), NOW()),
(@course1_id, 0, '控制流程', '条件语句和循环语句', 3, 0, NOW(), NOW()),
(@course1_id, 0, '面向对象编程', '类、对象、继承、多态', 4, 0, NOW(), NOW()),
(@course1_id, 0, '集合框架', 'List、Set、Map等集合类', 5, 0, NOW(), NOW());

-- 通过章节标题和课程ID获取章节ID
SET @chapter1_id = (SELECT id FROM chapter WHERE course_id = @course1_id AND title = 'Java基础入门');
SET @chapter2_id = (SELECT id FROM chapter WHERE course_id = @course1_id AND title = '变量与数据类型');
SET @chapter3_id = (SELECT id FROM chapter WHERE course_id = @course1_id AND title = '控制流程');
SET @chapter4_id = (SELECT id FROM chapter WHERE course_id = @course1_id AND title = '面向对象编程');
SET @chapter5_id = (SELECT id FROM chapter WHERE course_id = @course1_id AND title = '集合框架');

-- 添加小节数据（Java课程）
INSERT INTO `section` (`chapter_id`, `course_id`, `title`, `description`, `sort_order`, `duration`, `resource_type`, `resource_url`, `is_free`, `deleted`, `create_time`, `update_time`) VALUES
(@chapter1_id, @course1_id, 'Java简介与历史', '了解Java语言的发展历史和特点', 1, 30, 'video', 'https://www.w3schools.com/html/mov_bbb.mp4', 1, 0, NOW(), NOW()),
(@chapter1_id, @course1_id, '开发环境搭建', '安装JDK、配置环境变量、IDE使用', 2, 45, 'video', 'https://www.w3schools.com/html/movie.mp4', 1, 0, NOW(), NOW()),
(@chapter1_id, @course1_id, '第一个Java程序', '编写Hello World程序并运行', 3, 30, 'video', 'https://www.w3schools.com/html/mov_bbb.mp4', 1, 0, NOW(), NOW()),
(@chapter2_id, @course1_id, '基本数据类型', '8种基本数据类型详解', 1, 40, 'video', 'https://www.w3schools.com/html/mov_bbb.mp4', 1, 0, NOW(), NOW()),
(@chapter2_id, @course1_id, '变量与常量', '变量声明、作用域、常量定义', 2, 35, 'video', 'https://www.w3schools.com/html/movie.mp4', 1, 0, NOW(), NOW()),
(@chapter2_id, @course1_id, '类型转换', '自动类型转换和强制类型转换', 3, 30, 'video', 'https://www.w3schools.com/html/mov_bbb.mp4', 0, 0, NOW(), NOW()),
(@chapter3_id, @course1_id, 'if-else语句', '条件语句的使用', 1, 35, 'video', 'https://www.w3schools.com/html/mov_bbb.mp4', 1, 0, NOW(), NOW()),
(@chapter3_id, @course1_id, 'switch语句', '多分支选择语句', 2, 30, 'video', 'https://www.w3schools.com/html/movie.mp4', 1, 0, NOW(), NOW()),
(@chapter3_id, @course1_id, 'for循环', '循环语句的使用', 3, 40, 'video', 'https://www.w3schools.com/html/mov_bbb.mp4', 1, 0, NOW(), NOW()),
(@chapter3_id, @course1_id, 'while循环', 'while和do-while循环', 4, 30, 'video', 'https://www.w3schools.com/html/movie.mp4', 0, 0, NOW(), NOW()),
(@chapter4_id, @course1_id, '类与对象', '面向对象编程基础', 1, 50, 'video', 'https://www.w3schools.com/html/mov_bbb.mp4', 0, 0, NOW(), NOW()),
(@chapter4_id, @course1_id, '继承与多态', '继承机制和多态特性', 2, 60, 'video', 'https://www.w3schools.com/html/movie.mp4', 0, 0, NOW(), NOW()),
(@chapter4_id, @course1_id, '封装与访问控制', '访问修饰符的使用', 3, 40, 'video', 'https://www.w3schools.com/html/mov_bbb.mp4', 0, 0, NOW(), NOW()),
(@chapter5_id, @course1_id, 'ArrayList详解', 'List接口的实现类ArrayList', 1, 45, 'video', 'https://www.w3schools.com/html/movie.mp4', 1, 0, NOW(), NOW()),
(@chapter5_id, @course1_id, 'HashMap详解', 'Map接口的实现类HashMap', 2, 50, 'video', 'https://www.w3schools.com/html/mov_bbb.mp4', 0, 0, NOW(), NOW()),
(@chapter5_id, @course1_id, 'HashSet详解', 'Set接口的实现类HashSet', 3, 40, 'video', 'https://www.w3schools.com/html/movie.mp4', 0, 0, NOW(), NOW());

-- 通过小节标题和章节ID获取小节ID
SET @section1_id = (SELECT id FROM section WHERE chapter_id = @chapter1_id AND title = 'Java简介与历史');
SET @section2_id = (SELECT id FROM section WHERE chapter_id = @chapter1_id AND title = '开发环境搭建');
SET @section3_id = (SELECT id FROM section WHERE chapter_id = @chapter1_id AND title = '第一个Java程序');
SET @section4_id = (SELECT id FROM section WHERE chapter_id = @chapter2_id AND title = '基本数据类型');

-- 添加章节数据（数据结构与算法课程）
INSERT INTO `chapter` (`course_id`, `parent_id`, `title`, `description`, `sort_order`, `deleted`, `create_time`, `update_time`) VALUES
(@course2_id, 0, '线性表', '顺序表、链表的实现与应用', 1, 0, NOW(), NOW()),
(@course2_id, 0, '栈与队列', '栈、队列的特性与应用', 2, 0, NOW(), NOW()),
(@course2_id, 0, '树与二叉树', '二叉树、二叉搜索树、AVL树', 3, 0, NOW(), NOW()),
(@course2_id, 0, '图', '图的存储、遍历与最短路径', 4, 0, NOW(), NOW()),
(@course2_id, 0, '排序与查找', '常用排序算法与查找算法', 5, 0, NOW(), NOW());

-- 通过章节标题和课程ID获取章节ID（数据结构）
SET @ds_chapter1_id = (SELECT id FROM chapter WHERE course_id = @course2_id AND title = '线性表');
SET @ds_chapter2_id = (SELECT id FROM chapter WHERE course_id = @course2_id AND title = '栈与队列');
SET @ds_chapter3_id = (SELECT id FROM chapter WHERE course_id = @course2_id AND title = '树与二叉树');
SET @ds_chapter4_id = (SELECT id FROM chapter WHERE course_id = @course2_id AND title = '图');
SET @ds_chapter5_id = (SELECT id FROM chapter WHERE course_id = @course2_id AND title = '排序与查找');

-- 添加小节数据（数据结构与算法课程）
INSERT INTO `section` (`chapter_id`, `course_id`, `title`, `description`, `sort_order`, `duration`, `resource_type`, `resource_url`, `is_free`, `deleted`, `create_time`, `update_time`) VALUES
(@ds_chapter1_id, @course2_id, '顺序表', '顺序表的实现与基本操作', 1, 40, 'video', 'https://www.w3schools.com/html/mov_bbb.mp4', 1, 0, NOW(), NOW()),
(@ds_chapter1_id, @course2_id, '单链表', '单链表的实现与基本操作', 2, 45, 'video', 'https://www.w3schools.com/html/movie.mp4', 1, 0, NOW(), NOW()),
(@ds_chapter1_id, @course2_id, '双向链表', '双向链表的实现与应用', 3, 40, 'video', 'https://www.w3schools.com/html/mov_bbb.mp4', 1, 0, NOW(), NOW()),
(@ds_chapter2_id, @course2_id, '栈的实现', '栈的顺序存储与链式存储', 1, 35, 'video', 'https://www.w3schools.com/html/mov_bbb.mp4', 1, 0, NOW(), NOW()),
(@ds_chapter2_id, @course2_id, '队列的实现', '队列的顺序存储与链式存储', 2, 40, 'video', 'https://www.w3schools.com/html/movie.mp4', 1, 0, NOW(), NOW()),
(@ds_chapter2_id, @course2_id, '栈与队列应用', '表达式求值、括号匹配等', 3, 45, 'video', 'https://www.w3schools.com/html/mov_bbb.mp4', 0, 0, NOW(), NOW()),
(@ds_chapter3_id, @course2_id, '二叉树基本概念', '二叉树的定义、性质与存储', 1, 40, 'video', 'https://www.w3schools.com/html/mov_bbb.mp4', 1, 0, NOW(), NOW()),
(@ds_chapter3_id, @course2_id, '二叉树遍历', '前序、中序、后序、层序遍历', 2, 50, 'video', 'https://www.w3schools.com/html/movie.mp4', 1, 0, NOW(), NOW()),
(@ds_chapter3_id, @course2_id, '二叉搜索树', '二叉搜索树的实现与操作', 3, 55, 'video', 'https://www.w3schools.com/html/mov_bbb.mp4', 0, 0, NOW(), NOW()),
(@ds_chapter4_id, @course2_id, '图的存储', '邻接矩阵与邻接表', 1, 45, 'video', 'https://www.w3schools.com/html/mov_bbb.mp4', 1, 0, NOW(), NOW()),
(@ds_chapter4_id, @course2_id, '图的遍历', '深度优先与广度优先搜索', 2, 50, 'video', 'https://www.w3schools.com/html/movie.mp4', 1, 0, NOW(), NOW()),
(@ds_chapter4_id, @course2_id, '最短路径', 'Dijkstra算法与Floyd算法', 3, 60, 'video', 'https://www.w3schools.com/html/mov_bbb.mp4', 0, 0, NOW(), NOW()),
(@ds_chapter5_id, @course2_id, '冒泡排序与选择排序', '基础排序算法', 1, 35, 'video', 'https://www.w3schools.com/html/mov_bbb.mp4', 1, 0, NOW(), NOW()),
(@ds_chapter5_id, @course2_id, '快速排序与归并排序', '高效排序算法', 2, 55, 'video', 'https://www.w3schools.com/html/movie.mp4', 1, 0, NOW(), NOW()),
(@ds_chapter5_id, @course2_id, '二分查找', '二分查找算法与应用', 3, 40, 'video', 'https://www.w3schools.com/html/mov_bbb.mp4', 0, 0, NOW(), NOW());

-- 添加章节数据（数据库原理课程）
INSERT INTO `chapter` (`course_id`, `parent_id`, `title`, `description`, `sort_order`, `deleted`, `create_time`, `update_time`) VALUES
(@course3_id, 0, '数据库概述', '数据库系统基本概念', 1, 0, NOW(), NOW()),
(@course3_id, 0, '关系数据库', '关系模型与关系代数', 2, 0, NOW(), NOW()),
(@course3_id, 0, 'SQL语言', 'SQL查询与操作', 3, 0, NOW(), NOW()),
(@course3_id, 0, '数据库设计', 'ER模型与规范化', 4, 0, NOW(), NOW()),
(@course3_id, 0, '事务与并发控制', '事务管理与锁机制', 5, 0, NOW(), NOW());

-- 通过章节标题和课程ID获取章节ID（数据库）
SET @db_chapter1_id = (SELECT id FROM chapter WHERE course_id = @course3_id AND title = '数据库概述');
SET @db_chapter2_id = (SELECT id FROM chapter WHERE course_id = @course3_id AND title = '关系数据库');
SET @db_chapter3_id = (SELECT id FROM chapter WHERE course_id = @course3_id AND title = 'SQL语言');
SET @db_chapter4_id = (SELECT id FROM chapter WHERE course_id = @course3_id AND title = '数据库设计');
SET @db_chapter5_id = (SELECT id FROM chapter WHERE course_id = @course3_id AND title = '事务与并发控制');

-- 添加小节数据（数据库原理课程）
INSERT INTO `section` (`chapter_id`, `course_id`, `title`, `description`, `sort_order`, `duration`, `resource_type`, `resource_url`, `is_free`, `deleted`, `create_time`, `update_time`) VALUES
(@db_chapter1_id, @course3_id, '数据库系统简介', '数据库、DBMS、DBA等概念', 1, 35, 'video', 'https://www.w3schools.com/html/mov_bbb.mp4', 1, 0, NOW(), NOW()),
(@db_chapter1_id, @course3_id, '数据模型', '层次、网状、关系模型', 2, 40, 'video', 'https://www.w3schools.com/html/movie.mp4', 1, 0, NOW(), NOW()),
(@db_chapter1_id, @course3_id, '数据库系统结构', '三级模式与二级映像', 3, 35, 'video', 'https://www.w3schools.com/html/mov_bbb.mp4', 1, 0, NOW(), NOW()),
(@db_chapter2_id, @course3_id, '关系模型', '关系、关系模式、关系数据库', 1, 40, 'video', 'https://www.w3schools.com/html/mov_bbb.mp4', 1, 0, NOW(), NOW()),
(@db_chapter2_id, @course3_id, '关系代数', '选择、投影、连接等运算', 2, 50, 'video', 'https://www.w3schools.com/html/movie.mp4', 1, 0, NOW(), NOW()),
(@db_chapter2_id, @course3_id, '关系完整性', '实体完整性、参照完整性', 3, 40, 'video', 'https://www.w3schools.com/html/mov_bbb.mp4', 0, 0, NOW(), NOW()),
(@db_chapter3_id, @course3_id, 'SQL基本查询', 'SELECT语句基础', 1, 45, 'video', 'https://www.w3schools.com/html/mov_bbb.mp4', 1, 0, NOW(), NOW()),
(@db_chapter3_id, @course3_id, 'SQL高级查询', '连接查询、子查询', 2, 55, 'video', 'https://www.w3schools.com/html/movie.mp4', 1, 0, NOW(), NOW()),
(@db_chapter3_id, @course3_id, '数据更新', 'INSERT、UPDATE、DELETE', 3, 40, 'video', 'https://www.w3schools.com/html/mov_bbb.mp4', 0, 0, NOW(), NOW()),
(@db_chapter4_id, @course3_id, 'ER模型', '实体、属性、联系', 1, 45, 'video', 'https://www.w3schools.com/html/mov_bbb.mp4', 1, 0, NOW(), NOW()),
(@db_chapter4_id, @course3_id, 'ER图转换', 'ER模型转关系模式', 2, 50, 'video', 'https://www.w3schools.com/html/movie.mp4', 1, 0, NOW(), NOW()),
(@db_chapter4_id, @course3_id, '规范化理论', '第一范式到第三范式', 3, 55, 'video', 'https://www.w3schools.com/html/mov_bbb.mp4', 0, 0, NOW(), NOW()),
(@db_chapter5_id, @course3_id, '事务概念', 'ACID特性', 1, 40, 'video', 'https://www.w3schools.com/html/mov_bbb.mp4', 1, 0, NOW(), NOW()),
(@db_chapter5_id, @course3_id, '并发控制', '锁机制与隔离级别', 2, 50, 'video', 'https://www.w3schools.com/html/movie.mp4', 1, 0, NOW(), NOW()),
(@db_chapter5_id, @course3_id, '数据库恢复', '日志与备份恢复', 3, 45, 'video', 'https://www.w3schools.com/html/mov_bbb.mp4', 0, 0, NOW(), NOW());

-- =============================================
-- 第五部分：添加知识点数据
-- =============================================

INSERT INTO `knowledge_point` (`parent_id`, `course_id`, `name`, `description`, `difficulty`, `importance`, `sort_order`, `deleted`, `create_time`, `update_time`) VALUES
(0, @course1_id, 'Java基础', 'Java语言基础入门', 1, 5, 1, 0, NOW(), NOW()),
(0, @course1_id, '面向对象', '面向对象编程思想', 2, 5, 2, 0, NOW(), NOW()),
(0, @course1_id, '集合框架', 'Java集合框架学习', 2, 4, 3, 0, NOW(), NOW());

-- 通过知识点名称和课程ID获取父知识点ID
SET @kp_java = (SELECT id FROM knowledge_point WHERE course_id = @course1_id AND name = 'Java基础');
SET @kp_oop = (SELECT id FROM knowledge_point WHERE course_id = @course1_id AND name = '面向对象');
SET @kp_collection = (SELECT id FROM knowledge_point WHERE course_id = @course1_id AND name = '集合框架');

-- 插入子知识点
INSERT INTO `knowledge_point` (`parent_id`, `course_id`, `name`, `description`, `difficulty`, `importance`, `sort_order`, `deleted`, `create_time`, `update_time`) VALUES
(@kp_java, @course1_id, '变量与数据类型', 'Java基本数据类型和变量声明', 1, 5, 1, 0, NOW(), NOW()),
(@kp_java, @course1_id, '控制流程', '条件语句和循环语句', 1, 4, 2, 0, NOW(), NOW()),
(@kp_oop, @course1_id, '类与对象', '理解类和对象的概念', 2, 5, 1, 0, NOW(), NOW()),
(@kp_oop, @course1_id, '继承与多态', '继承机制和多态特性', 2, 5, 2, 0, NOW(), NOW()),
(@kp_collection, @course1_id, 'List接口', 'List接口及其实现类', 2, 4, 1, 0, NOW(), NOW()),
(@kp_collection, @course1_id, 'Map接口', 'Map接口及其实现类', 2, 4, 2, 0, NOW(), NOW());

-- 通过子知识点名称和父知识点ID获取子知识点ID
SET @kp_vars = (SELECT id FROM knowledge_point WHERE parent_id = @kp_java AND name = '变量与数据类型');
SET @kp_control = (SELECT id FROM knowledge_point WHERE parent_id = @kp_java AND name = '控制流程');
SET @kp_class = (SELECT id FROM knowledge_point WHERE parent_id = @kp_oop AND name = '类与对象');

-- =============================================
-- 第六部分：添加资源中心数据
-- =============================================

INSERT INTO `resource_category` (`parent_id`, `name`, `description`, `sort_order`, `is_deleted`, `create_time`) VALUES
(0, '教学视频', '各类教学视频资源', 1, 0, NOW()),
(0, '文档资料', 'PDF、Word等文档资料', 2, 0, NOW()),
(0, '习题练习', '习题、测验等练习资料', 3, 0, NOW()),
(0, '课件讲义', '课程PPT和讲义', 4, 0, NOW());

-- 通过名称获取资源分类ID
SET @cat_video = (SELECT id FROM resource_category WHERE name = '教学视频');
SET @cat_doc = (SELECT id FROM resource_category WHERE name = '文档资料');
SET @cat_exercise = (SELECT id FROM resource_category WHERE name = '习题练习');
SET @cat_courseware = (SELECT id FROM resource_category WHERE name = '课件讲义');

INSERT INTO `resource` (`category_id`, `course_id`, `knowledge_point_id`, `title`, `description`, `type`, `file_url`, `file_size`, `file_name`, `cover_url`, `duration`, `view_count`, `download_count`, `uploaded_by`, `is_public`, `deleted`, `create_time`, `update_time`) VALUES
(@cat_video, @course1_id, @kp_vars, 'Java变量与数据类型详解', '从零开始学习Java变量声明和8种基本数据类型', 'video', 'https://www.w3schools.com/html/mov_bbb.mp4', 524288000, 'java-variables.mp4', NULL, 3600, 1258, 456, 1001, 1, 0, NOW(), NOW()),
(@cat_video, @course1_id, @kp_control, 'Java控制流程精讲', '详细讲解if-else、switch、for循环、while循环等控制流程语句', 'video', 'https://www.w3schools.com/html/movie.mp4', 485760000, 'java-control-flow.mp4', NULL, 2800, 987, 324, 1001, 1, 0, NOW(), NOW()),
(@cat_doc, @course1_id, @kp_class, 'Java集合框架学习笔记', 'List、Set、Map接口及其实现类的详细笔记', 'document', 'https://www.w3schools.com/html/mov_bbb.mp4', 2097152, 'java-collection-notes.pdf', NULL, NULL, 4567, 2345, 1001, 1, 0, NOW(), NOW()),
(@cat_courseware, @course1_id, NULL, 'Java程序设计PPT-第1章', 'Java程序设计课程第一章PPT讲义', 'document', 'https://www.w3schools.com/html/movie.mp4', 10485760, 'java-chapter1.pptx', NULL, NULL, 3421, 1876, 1001, 1, 0, NOW(), NOW()),
(@cat_courseware, @course1_id, NULL, 'Java程序设计PPT-第2章', 'Java程序设计课程第二章PPT讲义', 'document', 'https://sample-videos.com/video123/mp4/720/big_buck_bunny_720p_1mb.mp4', 11534336, 'java-chapter2.pptx', NULL, NULL, 2890, 1654, 1001, 1, 0, NOW(), NOW()),
(@cat_exercise, @course1_id, @kp_vars, 'Java基础练习题-第1套', '包含变量声明、数据类型转换等基础练习题', 'document', 'https://www.w3schools.com/html/mov_bbb.mp4', 1048576, 'java-exercise1.pdf', NULL, NULL, 5678, 3456, 1001, 1, 0, NOW(), NOW()),
(@cat_exercise, @course1_id, @kp_control, 'Java基础练习题-第2套', '包含控制流程相关的练习题', 'document', 'https://www.w3schools.com/html/movie.mp4', 1048576, 'java-exercise2.pdf', NULL, NULL, 4321, 2890, 1001, 1, 0, NOW(), NOW());

-- 通过标题获取资源ID
SET @res1_id = (SELECT id FROM resource WHERE title = 'Java变量与数据类型详解');
SET @res2_id = (SELECT id FROM resource WHERE title = 'Java控制流程精讲');
SET @res3_id = (SELECT id FROM resource WHERE title = 'Java集合框架学习笔记');
SET @res4_id = (SELECT id FROM resource WHERE title = 'Java程序设计PPT-第1章');
SET @res5_id = (SELECT id FROM resource WHERE title = 'Java程序设计PPT-第2章');
SET @res6_id = (SELECT id FROM resource WHERE title = 'Java基础练习题-第1套');
SET @res7_id = (SELECT id FROM resource WHERE title = 'Java基础练习题-第2套');

-- 收藏和历史记录使用 @user_id
INSERT INTO `resource_favorite` (`user_id`, `resource_id`, `create_time`) VALUES
(@user_id, @res1_id, NOW()),
(@user_id, @res3_id, NOW()),
(@user_id, @res6_id, NOW());

INSERT INTO `resource_history` (`user_id`, `resource_id`, `view_duration`, `last_position`, `create_time`) VALUES
(@user_id, @res1_id, 1800, 2400, NOW()),
(@user_id, @res2_id, 900, 1200, DATE_SUB(NOW(), INTERVAL 1 DAY)),
(@user_id, @res6_id, 300, 300, DATE_SUB(NOW(), INTERVAL 2 DAY));

-- =============================================
-- 第七部分：添加笔记数据
-- =============================================

INSERT INTO `note_tag` (`user_id`, `name`, `color`, `sort_order`, `is_deleted`, `create_time`, `update_time`) VALUES
(@user_id, '重要', '#ff4d4f', 1, 0, NOW(), NOW()),
(@user_id, '待复习', '#faad14', 2, 0, NOW(), NOW()),
(@user_id, '已掌握', '#52c41a', 3, 0, NOW(), NOW());

-- 通过名称获取标签ID
SET @tag1 = (SELECT id FROM note_tag WHERE user_id = @user_id AND name = '重要');
SET @tag2 = (SELECT id FROM note_tag WHERE user_id = @user_id AND name = '待复习');
SET @tag3 = (SELECT id FROM note_tag WHERE user_id = @user_id AND name = '已掌握');

INSERT INTO `note` (`user_id`, `course_id`, `chapter_id`, `section_id`, `knowledge_point_id`, `title`, `content`, `is_top`, `is_public`, `is_favorite`, `share_token`, `view_count`, `like_count`, `deleted`, `create_time`, `update_time`) VALUES
(@user_id, @course1_id, @chapter1_id, @section1_id, @kp_vars, 'Java变量学习笔记', 'Java有8种基本数据类型：byte、short、int、long、float、double、boolean、char', 1, 1, 1, NULL, 256, 32, 0, NOW(), NOW()),
(@user_id, @course1_id, @chapter2_id, @section4_id, @kp_class, '面向对象编程笔记', '封装、继承、多态是面向对象的三大特性', 0, 1, 1, NULL, 128, 16, 0, NOW(), NOW());

-- 通过标题获取笔记ID
SET @note1 = (SELECT id FROM note WHERE user_id = @user_id AND title = 'Java变量学习笔记');
SET @note2 = (SELECT id FROM note WHERE user_id = @user_id AND title = '面向对象编程笔记');

INSERT INTO `note_tag_relation` (`note_id`, `tag_id`) VALUES
(@note1, @tag1),
(@note1, @tag3),
(@note2, @tag2);

-- =============================================
-- 第八部分：添加作业数据
-- =============================================

INSERT INTO `homework` (`course_id`, `chapter_id`, `title`, `description`, `content`, `total_score`, `pass_score`, `start_time`, `end_time`, `allow_late`, `late_penalty`, `submit_type`, `auto_grade`, `status`, `created_by`, `deleted`, `create_time`, `update_time`) VALUES
(@course1_id, @chapter1_id, 'Java基础测试作业', '测试Java基础知识，包括数据类型、变量、运算符等', '完成以下题目', 100, 60, DATE_SUB(NOW(), INTERVAL 14 DAY), DATE_SUB(NOW(), INTERVAL 7 DAY), 1, 10.00, 1, 1, 1, 1001, 0, NOW(), NOW()),
(@course1_id, @chapter1_id, 'Java基础作业2', '继续巩固Java基础', '完成作业', 100, 60, NOW(), DATE_ADD(NOW(), INTERVAL 7 DAY), 1, 10.00, 1, 1, 1, 1001, 0, NOW(), NOW()),
(@course1_id, @chapter2_id, 'Java变量与数据类型专项练习', '深入练习Java变量声明和数据类型转换', '完成以下题目，测试你对变量和数据类型的掌握程度', 100, 60, NOW(), DATE_ADD(NOW(), INTERVAL 14 DAY), 1, 10.00, 1, 1, 1, 1001, 0, NOW(), NOW());

-- 通过标题获取作业ID
SET @hw1 = (SELECT id FROM homework WHERE course_id = @course1_id AND title = 'Java基础测试作业');
SET @hw2 = (SELECT id FROM homework WHERE course_id = @course1_id AND title = 'Java基础作业2');
SET @hw3 = (SELECT id FROM homework WHERE course_id = @course1_id AND title = 'Java变量与数据类型专项练习');

INSERT INTO `homework_question` (`homework_id`, `type`, `title`, `options`, `answer`, `analysis`, `score`, `sort_order`, `is_deleted`, `create_time`) VALUES
(@hw1, 1, 'Java中，int类型占用多少个字节？', '["2", "4", "8", "1"]', 'B', 'int是Java中最常用的整数类型，占用4个字节', 20, 1, 0, NOW()),
(@hw1, 3, 'Java中，"=="用于比较对象的内容。', '["正确", "错误"]', 'B', '"=="用于比较对象的引用地址，equals()方法用于比较对象的内容', 20, 3, 0, NOW());

INSERT INTO `homework_question` (`homework_id`, `type`, `title`, `options`, `answer`, `analysis`, `score`, `sort_order`, `is_deleted`, `create_time`) VALUES
(@hw2, 1, 'Java中，定义常量使用哪个关键字？', '["final", "static", "const", "var"]', 'A', 'final关键字用于声明常量', 25, 1, 0, NOW()),
(@hw2, 3, 'Java支持多继承。', '["正确", "错误"]', 'B', 'Java只支持单继承', 25, 2, 0, NOW()),
(@hw2, 2, '简述Java的面向对象特性。', '[]', '封装、继承、多态', '需要描述三大特性', 50, 3, 0, NOW());

-- 为新作业添加题目：3个单选、1个多选、1个判断
INSERT INTO `homework_question` (`homework_id`, `type`, `title`, `options`, `answer`, `analysis`, `score`, `sort_order`, `is_deleted`, `create_time`) VALUES
(@hw3, 1, 'Java中，byte类型占用多少个字节？', '["1", "2", "4", "8"]', 'A', 'byte是最小的整数类型，占用1个字节', 20, 1, 0, NOW()),
(@hw3, 1, 'Java中，哪个数据类型用于表示单精度浮点数？', '["double", "float", "long", "decimal"]', 'B', 'float表示单精度浮点数，double表示双精度浮点数', 20, 2, 0, NOW()),
(@hw3, 1, 'Java中，char类型在内存中占用多少个字节？', '["1", "2", "4", "8"]', 'B', 'Java使用Unicode编码，char类型占用2个字节', 20, 3, 0, NOW()),
(@hw3, 2, '以下哪些是Java的基本数据类型？', '["String", "int", "boolean", "Double"]', 'BC', 'Java的基本数据类型包括：byte, short, int, long, float, double, boolean, char', 20, 4, 0, NOW()),
(@hw3, 3, 'Java中，变量声明时必须指定数据类型。', '["正确", "错误"]', 'A', 'Java是强类型语言，变量声明时必须显式指定数据类型', 20, 5, 0, NOW());

-- 获取作业题目ID
SET @hw_q1 = (SELECT id FROM homework_question WHERE homework_id = @hw1 AND sort_order = 1);
SET @hw_q2 = (SELECT id FROM homework_question WHERE homework_id = @hw1 AND sort_order = 3);

-- 作业提交使用 @user_id
INSERT INTO `homework_submission` (`homework_id`, `user_id`, `status`, `total_score`, `is_late`, `submit_time`, `grade_time`, `graded_by`, `comment`, `deleted`, `create_time`, `update_time`) VALUES
(@hw1, @user_id, 2, 90, 0, DATE_SUB(NOW(), INTERVAL 10 DAY), DATE_SUB(NOW(), INTERVAL 9 DAY), 1001, '完成得很好！', 0, DATE_SUB(NOW(), INTERVAL 10 DAY), DATE_SUB(NOW(), INTERVAL 9 DAY));

-- 获取提交ID
SET @sub1 = LAST_INSERT_ID();

INSERT INTO `homework_answer` (`submission_id`, `question_id`, `user_id`, `answer_content`, `score`, `comment`, `is_correct`, `is_marked`, `create_time`, `update_time`) VALUES
(@sub1, @hw_q1, @user_id, 'B', 20, '正确', 1, 1, NOW(), NOW()),
(@sub1, @hw_q2, @user_id, 'B', 20, '正确', 1, 1, NOW(), NOW());

-- =============================================
-- 第九部分：添加考试数据
-- =============================================

INSERT INTO `exam` (`course_id`, `name`, `description`, `type`, `total_score`, `pass_score`, `duration`, `start_time`, `end_time`, `enter_time`, `max_enter_count`, `allow_cheat_screen_count`, `auto_submit`, `show_answer`, `show_score`, `status`, `created_by`, `deleted`, `create_time`, `update_time`) VALUES
(@course1_id, 'Java基础小测验', '简短的Java基础测试，包含3道题目', 1, 100, 60, 30, DATE_SUB(NOW(), INTERVAL 14 DAY), DATE_SUB(NOW(), INTERVAL 7 DAY), NOW(), 2, 2, 1, 1, 1, 1, 1001, 0, NOW(), NOW()),
(@course1_id, 'Java期中测试', '综合性的Java知识测试', 2, 100, 60, 60, NOW(), DATE_ADD(NOW(), INTERVAL 14 DAY), NOW(), 1, 3, 1, 1, 1, 1, 1001, 0, NOW(), NOW()),
(@course1_id, 'Java单元测试', 'Java单元测试', 1, 100, 60, 45, DATE_ADD(NOW(), INTERVAL 7 DAY), DATE_ADD(NOW(), INTERVAL 21 DAY), NOW(), 2, 2, 1, 1, 1, 1, 1001, 0, NOW(), NOW());

-- 通过名称获取考试ID
SET @exam1 = (SELECT id FROM exam WHERE course_id = @course1_id AND name = 'Java基础小测验');
SET @exam2 = (SELECT id FROM exam WHERE course_id = @course1_id AND name = 'Java期中测试');
SET @exam3 = (SELECT id FROM exam WHERE course_id = @course1_id AND name = 'Java单元测试');

INSERT INTO `exam_paper` (`exam_id`, `name`, `total_score`, `total_questions`, `is_random`, `is_deleted`, `create_time`) VALUES
(@exam1, 'Java基础测验试卷', 100, 3, 0, 0, NOW());

SET @paper1 = LAST_INSERT_ID();

INSERT INTO `exam_question` (`paper_id`, `type`, `title`, `options`, `answer`, `analysis`, `score`, `sort_order`, `is_deleted`, `create_time`) VALUES
(@paper1, 1, 'Java中，定义常量使用哪个关键字？', '["final", "static", "const", "var"]', 'A', 'final关键字用于声明常量，一旦赋值后不能修改', 40, 1, 0, NOW()),
(@paper1, 3, 'Java支持多继承。', '["正确", "错误"]', 'B', 'Java只支持单继承，一个类只能直接继承一个父类，但可以实现多个接口', 30, 2, 0, NOW()),
(@paper1, 4, 'Java中，获取数组长度的属性是______。', '[]', 'length', 'Java数组的length属性用于获取数组长度，注意不是方法', 30, 3, 0, NOW());

INSERT INTO `exam_paper` (`exam_id`, `name`, `total_score`, `total_questions`, `is_random`, `is_deleted`, `create_time`) VALUES
(@exam2, 'Java期中测试试卷', 100, 5, 0, 0, NOW());

SET @paper2 = LAST_INSERT_ID();

INSERT INTO `exam_question` (`paper_id`, `type`, `title`, `options`, `answer`, `analysis`, `score`, `sort_order`, `is_deleted`, `create_time`) VALUES
(@paper2, 1, 'Java中，哪个不是基本数据类型？', '["int", "String", "double", "boolean"]', 'B', 'String是引用类型', 20, 1, 0, NOW()),
(@paper2, 1, 'Java中，main方法的返回类型是？', '["int", "void", "String", "boolean"]', 'B', 'main方法必须返回void', 20, 2, 0, NOW()),
(@paper2, 3, '接口中的方法默认是public的。', '["正确", "错误"]', 'A', '接口中的方法默认是public abstract的', 20, 3, 0, NOW()),
(@paper2, 3, '抽象类可以被实例化。', '["正确", "错误"]', 'B', '抽象类不能被直接实例化', 20, 4, 0, NOW()),
(@paper2, 4, 'Java中，==和equals()的区别是______。', '[]', '==比较引用，equals()比较内容', '需要正确描述两者的区别', 20, 5, 0, NOW());

INSERT INTO `exam_paper` (`exam_id`, `name`, `total_score`, `total_questions`, `is_random`, `is_deleted`, `create_time`) VALUES
(@exam3, 'Java单元测试试卷', 100, 4, 0, 0, NOW());

SET @paper3 = LAST_INSERT_ID();

INSERT INTO `exam_question` (`paper_id`, `type`, `title`, `options`, `answer`, `analysis`, `score`, `sort_order`, `is_deleted`, `create_time`) VALUES
(@paper3, 1, 'Java中，int类型占用多少个字节？', '["2", "4", "8", "1"]', 'B', 'int是Java中最常用的整数类型，占用4个字节', 25, 1, 0, NOW()),
(@paper3, 3, 'Java支持多继承。', '["正确", "错误"]', 'B', 'Java只支持单继承', 25, 2, 0, NOW()),
(@paper3, 1, 'Java中，定义常量使用哪个关键字？', '["final", "static", "const", "var"]', 'A', 'final关键字用于声明常量', 25, 3, 0, NOW()),
(@paper3, 4, 'Java中，获取数组长度的属性是______。', '[]', 'length', 'Java数组的length属性用于获取数组长度', 25, 4, 0, NOW());

-- 获取考试题目ID
SET @eq1 = (SELECT id FROM exam_question WHERE paper_id = @paper1 AND sort_order = 1);
SET @eq2 = (SELECT id FROM exam_question WHERE paper_id = @paper1 AND sort_order = 2);
SET @eq3 = (SELECT id FROM exam_question WHERE paper_id = @paper1 AND sort_order = 3);

-- 考试记录使用 @user_id
INSERT INTO `exam_record` (`exam_id`, `user_id`, `paper_id`, `enter_count`, `cheat_screen_count`, `status`, `total_score`, `objective_score`, `subjective_score`, `enter_time`, `submit_time`, `grade_time`, `graded_by`, `comment`, `deleted`, `create_time`, `update_time`) VALUES
(@exam1, @user_id, @paper1, 1, 0, 3, 95, 70, 25, DATE_SUB(NOW(), INTERVAL 10 DAY), DATE_SUB(NOW(), INTERVAL 10 DAY), DATE_SUB(NOW(), INTERVAL 9 DAY), 1001, '优秀！', 0, DATE_SUB(NOW(), INTERVAL 10 DAY), DATE_SUB(NOW(), INTERVAL 9 DAY));

SET @record1 = LAST_INSERT_ID();

INSERT INTO `exam_answer` (`record_id`, `question_id`, `user_id`, `answer_content`, `score`, `comment`, `is_correct`, `is_marked`, `create_time`, `update_time`) VALUES
(@record1, @eq1, @user_id, 'A', 40, '正确', 1, 1, NOW(), NOW()),
(@record1, @eq2, @user_id, 'B', 30, '正确', 1, 1, NOW(), NOW()),
(@record1, @eq3, @user_id, 'length', 25, '正确', 1, 1, NOW(), NOW());

INSERT INTO `exam_record` (`exam_id`, `user_id`, `paper_id`, `enter_count`, `cheat_screen_count`, `status`, `total_score`, `objective_score`, `subjective_score`, `enter_time`, `submit_time`, `grade_time`, `graded_by`, `comment`, `deleted`, `create_time`, `update_time`) VALUES
(@exam2, @user_id, @paper2, 1, 0, 1, NULL, NULL, NULL, DATE_SUB(NOW(), INTERVAL 1 HOUR), NULL, NULL, NULL, NULL, 0, DATE_SUB(NOW(), INTERVAL 1 HOUR), NOW());

-- =============================================
-- 第十部分：添加实验数据
-- =============================================

INSERT INTO `experiment` (`course_id`, `name`, `description`, `purpose`, `steps`, `environment`, `requirement`, `template_url`, `total_score`, `start_time`, `end_time`, `status`, `created_by`, `deleted`, `create_time`, `update_time`) VALUES
(@course1_id, 'Java基础编程实验', '本实验旨在帮助学生掌握Java编程语言的基础语法', '1. 掌握Java基本数据类型\n2. 学会使用条件语句', '1. 配置Java开发环境\n2. 编写Hello World程序', 'JDK 8+，IntelliJ IDEA', '1. 独立完成所有实验步骤\n2. 代码规范', 'https://example.com/templates/java-basic.docx', 100.00, DATE_SUB(NOW(), INTERVAL 21 DAY), DATE_SUB(NOW(), INTERVAL 7 DAY), 1, 1001, 0, NOW(), NOW()),
(@course1_id, '面向对象编程实验', '掌握面向对象编程思想', '1. 设计类和对象\n2. 实现继承和多态', '1. 分析需求\n2. 设计类结构', 'JDK 8+，Eclipse', '1. 代码注释清晰\n2. 功能完整', 'https://example.com/templates/java-oop.docx', 100.00, NOW(), DATE_ADD(NOW(), INTERVAL 21 DAY), 1, 1001, 0, NOW(), NOW());

-- 通过名称获取实验ID
SET @exp1 = (SELECT id FROM experiment WHERE course_id = @course1_id AND name = 'Java基础编程实验');
SET @exp2 = (SELECT id FROM experiment WHERE course_id = @course1_id AND name = '面向对象编程实验');

-- 实验任务使用 @user_id
INSERT INTO `experiment_task` (`experiment_id`, `user_id`, `title`, `description`, `status`, `report_url`, `report_content`, `score`, `comment`, `start_time`, `submit_time`, `grade_time`, `graded_by`, `create_time`, `update_time`) VALUES
(@exp1, @user_id, 'Java基础编程实验', '完成基础编程练习', 3, 'https://example.com/reports/user1-java.pdf', '# Java基础实验报告\n\n完成情况：良好', 88, '完成得不错！', DATE_SUB(NOW(), INTERVAL 14 DAY), DATE_SUB(NOW(), INTERVAL 10 DAY), DATE_SUB(NOW(), INTERVAL 7 DAY), 1001, DATE_SUB(NOW(), INTERVAL 14 DAY), DATE_SUB(NOW(), INTERVAL 7 DAY));

INSERT INTO `experiment_task` (`experiment_id`, `user_id`, `title`, `description`, `status`, `report_url`, `report_content`, `score`, `comment`, `start_time`, `submit_time`, `grade_time`, `graded_by`, `create_time`, `update_time`) VALUES
(@exp2, @user_id, '面向对象编程实验', '进行中', 1, NULL, NULL, NULL, NULL, DATE_SUB(NOW(), INTERVAL 3 DAY), NULL, NULL, NULL, DATE_SUB(NOW(), INTERVAL 3 DAY), NOW());

-- =============================================
-- 第十一部分：添加实训数据
-- =============================================

INSERT INTO `training` (`course_id`, `name`, `description`, `tasks`, `period`, `team_min_size`, `team_max_size`, `total_score`, `start_time`, `end_time`, `status`, `created_by`, `deleted`, `create_time`, `update_time`) VALUES
(@course1_id, 'Web应用开发实训', '本实训旨在让学生掌握完整的Web应用开发流程', '1. 需求分析与设计\n2. 数据库设计', '4周', 2, 4, 100.00, NOW(), DATE_ADD(NOW(), INTERVAL 28 DAY), 1, 1001, 0, NOW(), NOW()),
(@course2_id, '算法设计实训', '算法设计与分析实训', '1. 算法设计\n2. 性能分析', '3周', 2, 3, 100.00, NOW(), DATE_ADD(NOW(), INTERVAL 21 DAY), 1, 1002, 0, NOW(), NOW());

-- 通过名称获取实训ID
SET @training1 = (SELECT id FROM training WHERE course_id = @course1_id AND name = 'Web应用开发实训');
SET @training2 = (SELECT id FROM training WHERE course_id = @course2_id AND name = '算法设计实训');

-- 团队使用 @user_id
INSERT INTO `team` (`training_id`, `name`, `leader_id`, `description`, `max_size`, `status`, `deleted`, `create_time`, `update_time`) VALUES
(@training1, '创新小组', @user_id, '专注于创新应用开发的团队', 4, 1, 0, NOW(), NOW()),
(@training2, '算法小组', @user_id, '专注于算法学习', 3, 1, 0, NOW(), NOW());

-- 通过团队名称获取团队ID
SET @team1 = (SELECT id FROM team WHERE training_id = @training1 AND name = '创新小组');
SET @team2 = (SELECT id FROM team WHERE training_id = @training2 AND name = '算法小组');

INSERT INTO `team_member` (`team_id`, `user_id`, `role`, `join_time`, `is_deleted`) VALUES
(@team1, @user_id, 'leader', NOW(), 0),
(@team2, @user_id, 'leader', NOW(), 0);

INSERT INTO `training_document` (`team_id`, `training_id`, `type`, `name`, `file_url`, `file_size`, `description`, `uploaded_by`, `create_time`) VALUES
(@team1, @training1, 'requirement', '需求分析文档.pdf', 'https://example.com/docs/req1.pdf', 1024000, '项目需求分析说明书', @user_id, NOW());

INSERT INTO `training_progress` (`team_id`, `training_id`, `stage`, `description`, `progress_percent`, `created_by`, `create_time`) VALUES
(@team1, @training1, '需求分析', '已完成需求收集与分析', 20, @user_id, DATE_SUB(NOW(), INTERVAL 3 DAY));

-- =============================================
-- 第十二部分：添加分组协作数据
-- =============================================

INSERT INTO `study_group` (`course_id`, `training_id`, `name`, `description`, `avatar_url`, `creator_id`, `max_size`, `current_size`, `status`, `is_public`, `create_time`, `update_time`) VALUES
(@course1_id, NULL, 'Java编程交流小组', '一起学习Java编程，互相帮助', NULL, @user_id, 10, 1, 1, 1, NOW(), NOW()),
(@course2_id, NULL, '数据结构学习小组', '讨论数据结构问题', NULL, @user_id, 8, 1, 1, 1, NOW(), NOW());

-- 通过小组名称获取小组ID
SET @sg1 = (SELECT id FROM study_group WHERE course_id = @course1_id AND name = 'Java编程交流小组');
SET @sg2 = (SELECT id FROM study_group WHERE course_id = @course2_id AND name = '数据结构学习小组');

INSERT INTO `study_group_member` (`group_id`, `user_id`, `role`, `join_time`, `status`, `is_deleted`) VALUES
(@sg1, @user_id, 'leader', NOW(), 1, 0),
(@sg2, @user_id, 'leader', NOW(), 1, 0);

INSERT INTO `group_task` (`group_id`, `creator_id`, `title`, `description`, `due_date`, `status`, `is_deleted`, `create_time`, `update_time`) VALUES
(@sg1, @user_id, '完成Java基础练习', '完成课本第1-3章的练习题', DATE_ADD(NOW(), INTERVAL 7 DAY), 0, 0, NOW(), NOW()),
(@sg1, @user_id, '复习面向对象编程', '复习面向对象编程知识', DATE_ADD(NOW(), INTERVAL 10 DAY), 0, 0, NOW(), NOW());

INSERT INTO `group_discussion` (`group_id`, `creator_id`, `title`, `content`, `is_deleted`, `create_time`, `update_time`) VALUES
(@sg1, @user_id, 'Java中的抽象类和接口有什么区别？', '在学习Java面向对象编程时，遇到了抽象类和接口，不太清楚它们的具体区别', 0, NOW(), NOW()),
(@sg1, @user_id, '如何更好地理解多态？', '多态到底是什么？怎么使用？', 0, NOW(), NOW());

-- 通过讨论标题获取讨论ID
SET @gd1 = (SELECT id FROM group_discussion WHERE group_id = @sg1 AND title = 'Java中的抽象类和接口有什么区别？');
SET @gd2 = (SELECT id FROM group_discussion WHERE group_id = @sg1 AND title = '如何更好地理解多态？');

INSERT INTO `group_announcement` (`group_id`, `creator_id`, `title`, `content`, `is_top`, `is_deleted`, `create_time`, `update_time`) VALUES
(@sg1, @user_id, '小组第一次线上会议通知', '本周六晚上8点，我们将进行第一次线上会议', 1, 0, NOW(), NOW()),
(@sg1, @user_id, 'Java课程学习提醒', 'Java课程第三章内容已更新，请及时学习。', 0, 0, NOW(), NOW());

INSERT INTO `group_shared_resource` (`group_id`, `uploader_id`, `title`, `file_url`, `file_size`, `is_deleted`, `create_time`) VALUES
(@sg1, @user_id, 'Java基础教程.pdf', 'https://example.com/resources/java-basic-tutorial.pdf', 2048000, 0, NOW()),
(@sg1, @user_id, '面向对象编程笔记.pdf', 'https://example.com/resources/oop-notes.pdf', 1024000, 0, NOW());

INSERT INTO `group_collaborative_note` (`group_id`, `creator_id`, `title`, `content`, `is_deleted`, `create_time`, `update_time`) VALUES
(@sg1, @user_id, 'Java面向对象编程笔记', '面向对象编程的三大特性：封装、继承、多态...', 0, NOW(), NOW());

-- =============================================
-- 第十三部分：添加互动中心数据
-- =============================================

INSERT INTO `comment` (`course_id`, `user_id`, `content`, `parent_id`, `like_count`, `reply_count`, `rating`) VALUES
(@course1_id, @user_id, '这门课程讲解得非常清晰，老师很有耐心！', NULL, 12, 2, 5),
(@course2_id, @user_id, '数据结构课程很有挑战性！', NULL, 8, 0, 4),
(@course3_id, @user_id, '数据库课程很实用！', NULL, 6, 0, 5);

INSERT INTO `forum_post` (`course_id`, `user_id`, `title`, `content`, `view_count`, `reply_count`, `is_top`, `is_essence`, `like_count`, `deleted`) VALUES
(@course1_id, @user_id, '【讨论】如何更好地学习这门课程？', '大家好，我是刚加入课程的新同学，想请教一下大家有什么好的学习方法可以分享吗？', 156, 12, 1, 1, 25, 0),
(@course1_id, @user_id, '分享一个Java学习资源网站', '推荐一个很好的Java学习网站：https://www.example.com/java', 89, 5, 0, 1, 18, 0),
(@course2_id, @user_id, '数据结构学习心得', '学习数据结构一段时间了，分享一下我的学习心得...', 123, 8, 1, 0, 32, 0);

-- 通过帖子标题获取帖子ID
SET @fp1 = (SELECT id FROM forum_post WHERE course_id = @course1_id AND title = '【讨论】如何更好地学习这门课程？');
SET @fp2 = (SELECT id FROM forum_post WHERE course_id = @course1_id AND title = '分享一个Java学习资源网站');
SET @fp3 = (SELECT id FROM forum_post WHERE course_id = @course2_id AND title = '数据结构学习心得');

INSERT INTO `message` (`user_id`, `type`, `title`, `content`, `is_read`) VALUES
(@user_id, 1, '作业批改完成', '您提交的Java基础测试作业已经批改完成，得分：90分', 0),
(@user_id, 2, '考试提醒', 'Java期中测试正在进行中，请及时完成！', 0),
(@user_id, 3, '课程更新通知', '第三章内容已更新，请及时查看。', 1);

-- =============================================
-- 第十四部分：添加问题中心数据
-- =============================================

INSERT INTO `question_category` (`parent_id`, `name`, `description`, `sort_order`, `is_deleted`, `create_time`) VALUES
(0, '学习问题', '关于课程学习的相关问题', 1, 0, NOW()),
(0, '技术问题', '关于系统使用和技术的问题', 2, 0, NOW()),
(0, '账号问题', '关于账号、登录等问题', 3, 0, NOW());

-- 通过分类名称获取分类ID
SET @qc1 = (SELECT id FROM question_category WHERE name = '学习问题');
SET @qc2 = (SELECT id FROM question_category WHERE name = '技术问题');
SET @qc3 = (SELECT id FROM question_category WHERE name = '账号问题');

INSERT INTO `question_category` (`parent_id`, `name`, `description`, `sort_order`, `is_deleted`, `create_time`) VALUES
(@qc1, '作业问题', '关于作业的疑问', 1, 0, NOW()),
(@qc1, '考试问题', '关于考试的疑问', 2, 0, NOW()),
(@qc1, '课程内容问题', '关于课程内容的疑问', 3, 0, NOW());

-- 通过子分类名称获取子分类ID
SET @qc_hw = (SELECT id FROM question_category WHERE parent_id = @qc1 AND name = '作业问题');
SET @qc_exam = (SELECT id FROM question_category WHERE parent_id = @qc1 AND name = '考试问题');

INSERT INTO `faq` (`category_id`, `question`, `answer`, `view_count`, `sort_order`, `is_hot`, `is_deleted`, `create_time`) VALUES
(@qc_hw, '作业提交后可以修改吗？', '在作业截止日期之前，可以修改已提交的作业', 980, 1, 1, 0, NOW()),
(@qc_exam, '考试时间有多长？', '不同考试的时长不同，具体考试时长请查看考试详情页', 1120, 1, 1, 0, NOW()),
(@qc3, '忘记密码怎么办？', '点击登录页面的"忘记密码"链接，按照提示操作即可重置密码', 756, 1, 1, 0, NOW());

INSERT INTO `problem` (`user_id`, `category_id`, `title`, `description`, `status`, `priority`, `deleted`, `create_time`, `update_time`) VALUES
(@user_id, @qc_hw, '第三章作业第三题不太理解', '题目是关于数组排序的，看了视频还是不太懂怎么实现', 0, 1, 0, NOW(), NOW()),
(@user_id, @qc_exam, '考试可以携带笔记吗？', '想问下考试的时候可以看自己的笔记吗？', 1, 2, 0, NOW(), NOW()),
(@user_id, @qc2, '视频播放总是卡顿', '看课程视频的时候总是卡顿，网络没问题', 0, 2, 0, NOW(), NOW());

-- =============================================
-- 第十五部分：添加学习分析数据
-- =============================================

INSERT INTO `learning_profile` (`user_id`, `total_study_hours`, `total_courses`, `completed_courses`, `avg_score`, `strengths`, `weaknesses`, `suggestions`, `create_time`, `update_time`) VALUES
(@user_id, 45.50, 3, 0, 88.50, '逻辑思维强，编程能力突出', '需要加强理论基础学习', '建议多阅读技术文档', NOW(), NOW());

INSERT INTO `learning_behavior` (`user_id`, `course_id`, `chapter_id`, `section_id`, `behavior_type`, `duration`, `details`, `create_time`) VALUES
(@user_id, @course1_id, @chapter1_id, @section1_id, 'VIEW', 1800, '观看Java简介视频', DATE_SUB(NOW(), INTERVAL 1 HOUR)),
(@user_id, @course1_id, @chapter1_id, @section2_id, 'VIEW', 2700, '观看开发环境搭建视频', DATE_SUB(NOW(), INTERVAL 2 HOUR)),
(@user_id, @course1_id, @chapter1_id, @section3_id, 'VIEW', 1080, '观看第一个Java程序视频', DATE_SUB(NOW(), INTERVAL 5 HOUR)),
(@user_id, @course1_id, @chapter2_id, @section4_id, 'VIEW', 2400, '观看基本数据类型视频', DATE_SUB(NOW(), INTERVAL 1 DAY)),
(@user_id, @course1_id, NULL, NULL, 'PRACTICE', 3600, '完成Java基础练习题', DATE_SUB(NOW(), INTERVAL 1 DAY)),
(@user_id, @course2_id, 1, 1, 'VIEW', 2400, '观看数据结构视频', DATE_SUB(NOW(), INTERVAL 4 HOUR));

INSERT INTO `learning_progress` (`user_id`, `course_id`, `section_id`, `chapter_id`, `status`, `progress_percent`, `watch_duration`, `total_duration`, `last_position`, `last_learn_at`, `completed_at`) VALUES
(@user_id, @course1_id, @section1_id, @chapter1_id, 2, 100, 1800, 1800, 1800, DATE_SUB(NOW(), INTERVAL 1 HOUR), DATE_SUB(NOW(), INTERVAL 1 HOUR)),
(@user_id, @course1_id, @section2_id, @chapter1_id, 2, 100, 2700, 2700, 2700, DATE_SUB(NOW(), INTERVAL 2 HOUR), DATE_SUB(NOW(), INTERVAL 2 HOUR)),
(@user_id, @course1_id, @section3_id, @chapter1_id, 1, 60, 1080, 1800, 1080, DATE_SUB(NOW(), INTERVAL 5 HOUR), NULL),
(@user_id, @course1_id, @section4_id, @chapter2_id, 2, 100, 2400, 2400, 2400, DATE_SUB(NOW(), INTERVAL 1 DAY), DATE_SUB(NOW(), INTERVAL 1 DAY));

INSERT INTO `learning_habit` (`user_id`, `study_time_preference`, `study_style`, `daily_study_duration`, `study_schedule_type`, `is_fragmented`, `preferred_content_type`, `create_time`, `update_time`) VALUES
(@user_id, 'evening', 'practice', 120, 'regular', 0, 'video', NOW(), NOW());

INSERT INTO `learning_goal` (`user_id`, `course_id`, `goal_type`, `title`, `description`, `target_score`, `target_date`, `priority`, `status`, `create_time`, `update_time`) VALUES
(@user_id, @course1_id, 'course', '完成Java基础课程', '学习完整个Java基础课程并通过考试', 90.00, DATE_ADD(NOW(), INTERVAL 30 DAY), 1, 0, NOW(), NOW()),
(@user_id, @course2_id, 'course', '完成数据结构课程', '学习完数据结构课程', 85.00, DATE_ADD(NOW(), INTERVAL 45 DAY), 2, 0, NOW(), NOW()),
(@user_id, @course3_id, 'course', '完成数据库课程', '学习完数据库课程', 80.00, DATE_ADD(NOW(), INTERVAL 60 DAY), 3, 0, NOW(), NOW());

-- 获取学习目标ID
SET @goal1_id = (SELECT id FROM learning_goal WHERE user_id = @user_id AND title = '完成Java基础课程');

INSERT INTO `learning_path` (`user_id`, `course_id`, `goal_id`, `title`, `description`, `start_date`, `end_date`, `total_nodes`, `completed_nodes`, `status`, `is_auto_generated`, `create_time`, `update_time`) VALUES
(@user_id, @course1_id, @goal1_id, 'Java基础学习路径', '从零基础到掌握Java核心概念', CURDATE(), DATE_ADD(CURDATE(), INTERVAL 30 DAY), 10, 4, 1, 1, NOW(), NOW());

SET @lp1 = LAST_INSERT_ID();

INSERT INTO `learning_path_node` (`path_id`, `parent_node_id`, `node_type`, `related_id`, `title`, `description`, `estimated_duration`, `difficulty`, `sort_order`, `planned_date`, `is_key_point`, `create_time`, `update_time`) VALUES
(@lp1, 0, 'chapter', @chapter1_id, 'Java基础语法', '学习Java的基本语法', 3600, 1, 1, CURDATE(), 1, NOW(), NOW());

SET @lp_node1 = LAST_INSERT_ID();

INSERT INTO `learning_path_node` (`path_id`, `parent_node_id`, `node_type`, `related_id`, `title`, `description`, `estimated_duration`, `difficulty`, `sort_order`, `planned_date`, `is_key_point`, `create_time`, `update_time`) VALUES
(@lp1, @lp_node1, 'section', @section1_id, '变量与数据类型', '学习Java的变量和数据类型', 1800, 1, 1, CURDATE(), 1, NOW(), NOW());

SET @lp_node2 = LAST_INSERT_ID();

INSERT INTO `learning_path_progress` (`path_id`, `node_id`, `user_id`, `status`, `actual_duration`, `start_time`, `complete_time`, `mastery_level`, `notes`, `create_time`, `update_time`) VALUES
(@lp1, @lp_node2, @user_id, 2, 1800, DATE_SUB(NOW(), INTERVAL 2 DAY), DATE_SUB(NOW(), INTERVAL 1 DAY), 90, '已掌握', NOW(), NOW());

-- =============================================
-- 第十六部分：添加推荐数据
-- =============================================

INSERT INTO `recommendation` (`user_id`, `recommendation_type`, `related_id`, `title`, `description`, `reason`, `priority`, `status`, `create_time`) VALUES
(@user_id, 'COURSE', @course1_id, '推荐课程：Java程序设计基础', '从零开始学习Java编程语言', '基于您的学习历史推荐', 1, 0, NOW()),
(@user_id, 'RESOURCE', @res1_id, '推荐资源：Java变量与数据类型详解', '与您正在学习的内容相关', '内容相关性推荐', 2, 0, NOW()),
(@user_id, 'COURSE', @course2_id, '推荐课程：数据结构与算法', '学习常用数据结构和算法', '基于您的兴趣推荐', 3, 0, NOW());

INSERT INTO `user_preference` (`user_id`, `target_type`, `target_id`, `preference_type`, `create_time`) VALUES
(@user_id, 'COURSE', @course1_id, 'LIKE', NOW()),
(@user_id, 'RESOURCE', @res1_id, 'FAVORITE', NOW()),
(@user_id, 'KNOWLEDGE', @kp_vars, 'MASTERED', NOW());

-- =============================================
-- 第十七部分：添加成绩数据
-- =============================================

INSERT INTO `score` (`user_id`, `course_id`, `type`, `relation_id`, `relation_name`, `score`, `total_score`, `rank`, `comment`, `semester`, `deleted`, `create_time`, `update_time`) VALUES
(@user_id, @course1_id, 2, @hw1, 'Java基础测试作业', 90.00, 100.00, 1, '优秀！', '2024-2025第一学期', 0, NOW(), NOW()),
(@user_id, @course1_id, 3, @exam1, 'Java基础小测验', 95.00, 100.00, 1, '非常棒！', '2024-2025第一学期', 0, NOW(), NOW());

-- 获取第一个作业题目的ID
SET @first_hw_q_id = (SELECT MIN(id) FROM homework_question WHERE homework_id = @hw1);

INSERT INTO `wrong_question` (`user_id`, `question_id`, `question_type`, `homework_id`, `exam_id`, `course_id`, `knowledge_point_id`, `wrong_answer`, `wrong_time`, `wrong_count`, `is_mastered`, `last_retry_time`) VALUES
(@user_id, @first_hw_q_id, 'homework', @hw1, NULL, @course1_id, @kp_vars, 'A', DATE_SUB(NOW(), INTERVAL 3 DAY), 2, 0, NULL);

-- =============================================
-- 第十八部分：添加公告数据
-- =============================================

INSERT INTO `announcement` (`title`, `content`, `type`, `priority`, `publisher_id`, `publisher_name`, `start_time`, `end_time`, `deleted`, `create_time`, `update_time`) VALUES
('欢迎加入学生中心', '欢迎大家加入智能化在线教学支持服务平台！', 1, 1, 1001, '管理员', NOW(), DATE_ADD(NOW(), INTERVAL 30 DAY), 0, NOW(), NOW()),
('Java课程学习提醒', 'Java程序设计基础课程的第三章内容已更新，请同学们及时学习。', 2, 0, 1001, '张老师', NOW(), DATE_ADD(NOW(), INTERVAL 7 DAY), 0, NOW(), NOW()),
('系统维护通知', '本周五晚上20:00-22:00系统将进行例行维护，期间可能无法正常访问，请提前做好准备。', 1, 1, 1001, '管理员', DATE_ADD(NOW(), INTERVAL 3 DAY), DATE_ADD(NOW(), INTERVAL 4 DAY), 0, NOW(), NOW());

-- 通过公告标题获取公告ID
SET @anno1 = (SELECT id FROM announcement WHERE title = '欢迎加入学生中心');
SET @anno2 = (SELECT id FROM announcement WHERE title = 'Java课程学习提醒');
SET @anno3 = (SELECT id FROM announcement WHERE title = '系统维护通知');

INSERT INTO `announcement_read` (`announcement_id`, `user_id`, `read_at`) VALUES
(@anno1, @user_id, NOW()),
(@anno2, @user_id, NOW());

-- =============================================
-- 恢复外键检查
-- =============================================

SET FOREIGN_KEY_CHECKS = 1;

-- =============================================
-- 完成提示和验证
-- =============================================

SELECT '完整测试数据导入完成！' AS message;
SELECT CONCAT('用户ID: ', @user_id, ', 学号: 2024001') AS user_info;
SELECT CONCAT('已添加用户：', (SELECT COUNT(*) FROM student_user), ' 人') AS summary;
SELECT CONCAT('已添加课程：', (SELECT COUNT(*) FROM course), ' 门') AS summary;
SELECT CONCAT('已添加选课：', (SELECT COUNT(*) FROM course_enrollment WHERE user_id = @user_id), ' 条') AS summary;
SELECT CONCAT('已添加章节：', (SELECT COUNT(*) FROM chapter), ' 个') AS summary;
SELECT CONCAT('已添加小节：', (SELECT COUNT(*) FROM section), ' 个') AS summary;
SELECT CONCAT('已添加知识点：', (SELECT COUNT(*) FROM knowledge_point), ' 个') AS summary;
SELECT CONCAT('已添加资源：', (SELECT COUNT(*) FROM resource), ' 个') AS summary;
SELECT CONCAT('已添加笔记：', (SELECT COUNT(*) FROM note WHERE user_id = @user_id), ' 条') AS summary;
SELECT CONCAT('已添加作业：', (SELECT COUNT(*) FROM homework), ' 个（1个已完成，1个未完成）') AS summary;
SELECT CONCAT('已添加考试：', (SELECT COUNT(*) FROM exam), ' 场（1个已完成，1个进行中，1个未开始）') AS summary;
SELECT CONCAT('已添加实验：', (SELECT COUNT(*) FROM experiment), ' 个（1个已完成，1个进行中）') AS summary;
SELECT CONCAT('已添加学习进度：', (SELECT COUNT(*) FROM learning_progress WHERE user_id = @user_id), ' 条') AS summary;
SELECT CONCAT('已添加小组：', (SELECT COUNT(*) FROM study_group), ' 个') AS summary;
SELECT CONCAT('已添加成绩：', (SELECT COUNT(*) FROM score WHERE user_id = @user_id), ' 条') AS summary;
