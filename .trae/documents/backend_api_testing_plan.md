# 后端API测试计划

## 1. 系统功能分析

### 1.1 模块概览

| 序号 | 模块名称 | Controller | 功能点数量 |
|------|---------|-----------|-----------|
| 1 | 认证模块 | AuthController | 5 |
| 2 | 课程模块 | CourseController, ChapterController | 5 |
| 3 | 作业模块 | HomeworkController | 9 |
| 4 | 考试模块 | ExamController | 7 |
| 5 | 笔记模块 | NoteController | 12 |
| 6 | 资源模块 | ResourceController | 15 |
| 7 | 成绩模块 | ScoreController | 9 |
| 8 | 论坛模块 | ForumController | 4 |
| 9 | 学习小组模块 | StudyGroupController | 7 |
| 10 | 小组协作模块 | GroupCollaborationController | 5 |
| 11 | 小组互评模块 | GroupPeerReviewController | 4 |
| 12 | 学习路径模块 | LearningPathController | 8 |
| 13 | 学习分析模块 | LearningAnalysisController | 5 |
| 14 | 消息模块 | MessageController | 4 |
| 15 | 实验模块 | ExperimentController | 6 |
| 16 | 实训模块 | TrainingController | 4 |
| 17 | 推荐模块 | RecommendationController | 4 |
| 18 | FAQ模块 | FAQController | 5 |
| 19 | 评论模块 | CommentController | 4 |
| 20 | 学习记录模块 | LearningController | 4 |
| 21 | 问题模块 | ProblemController | 4 |
| 22 | 问答模块 | QuestionController | 6 |
| 23 | 测试数据模块 | TestController, TestDataController | 3 |

**总计：约130+个API接口**

---

## 2. 第一阶段：修复硬编码userId

### 2.1 需要修改的Controller列表

根据代码分析，以下Controller包含硬编码 `userId = 1L`：

1. CourseController
2. ChapterController
3. HomeworkController
4. ExamController
5. NoteController
6. ResourceController
7. ScoreController
8. ForumController
9. StudyGroupController
10. GroupCollaborationController
11. GroupPeerReviewController
12. LearningPathController
13. LearningAnalysisController
14. MessageController
15. ExperimentController
16. TrainingController
17. RecommendationController
18. CommentController
19. LearningController
20. ProblemController
21. QuestionController

### 2.2 修改方案

创建一个统一的用户信息获取工具类或使用Spring Security上下文获取当前登录用户ID：

**方案选择**：暂时使用从请求头或Session中获取userId的方式，为后续集成Spring Security做准备。

修改策略：
- 为需要userId的方法添加 `@RequestHeader(value = "userId", required = false) Long userId` 参数
- 或者创建一个 `@CurrentUser` 注解
- 保持向后兼容，如果没有提供userId，默认使用1L

### 2.3 修改文件清单

| 序号 | 文件路径 | 硬编码数量 |
|------|---------|-----------|
| 1 | CourseController.java | 2 |
| 2 | ChapterController.java | 0 |
| 3 | HomeworkController.java | 4 |
| 4 | ExamController.java | 3 |
| 5 | NoteController.java | 10 |
| 6 | ResourceController.java | 8 |
| 7 | ScoreController.java | 4 |
| 8 | ForumController.java | 2 |
| 9 | StudyGroupController.java | 3 |
| 10 | GroupCollaborationController.java | 2 |
| 11 | GroupPeerReviewController.java | 2 |
| 12 | LearningPathController.java | 5 |
| 13 | LearningAnalysisController.java | 4 |
| 14 | MessageController.java | 3 |
| 15 | ExperimentController.java | 3 |
| 16 | TrainingController.java | 2 |
| 17 | RecommendationController.java | 4 |
| 18 | CommentController.java | 2 |
| 19 | LearningController.java | 3 |
| 20 | ProblemController.java | 2 |
| 21 | QuestionController.java | 3 |

---

## 3. 第二阶段：API测试文档结构

### 3.1 测试文档格式

```markdown
# 后端API测试文档

## 模块名称
### API接口名称
- **接口路径**: /api/path
- **请求方法**: GET/POST/PUT/DELETE
- **测试状态**: ⏳ 待测试 / ✅ 通过 / ❌ 失败
- **测试时间**: 
- **请求参数**: 
- **响应数据**: 
- **错误信息**: (如失败)
```

### 3.2 测试状态标识
- ⏳ 待测试
- ✅ 通过
- ❌ 失败

---

## 4. 实施步骤

### 阶段1：修复硬编码userId
1. 创建用户ID获取工具类
2. 逐个修改21个Controller文件
3. 验证修改后的代码可正常编译

### 阶段2：创建测试文档框架
- 创建主测试文档
- 按模块组织API列表
- 记录所有API的基本信息

### 阶段3：初始化测试数据
- 调用 `/test/init-data` 初始化测试数据
- 确认测试用户和课程数据创建成功

### 阶段4：逐个模块测试
1. 认证模块
2. 课程模块
3. 作业模块
4. 考试模块
5. 笔记模块
6. 资源模块
7. 成绩模块
8. 论坛模块
9. 学习小组模块
10. 小组协作模块
11. 小组互评模块
12. 学习路径模块
13. 学习分析模块
14. 消息模块
15. 实验模块
16. 实训模块
17. 推荐模块
18. FAQ模块
19. 评论模块
20. 学习记录模块
21. 问题模块
22. 问答模块
23. 测试数据模块

### 阶段5：汇总测试结果
- 统计通过率
- 汇总失败接口列表
- 生成测试报告

---

## 5. 风险与注意事项

### 5.1 注意事项
- 修改时保持向后兼容
- 所有接口支持从请求头获取userId
- 需要先初始化测试数据才能正常测试
- 部分接口需要依赖数据先创建
- 注意接口的依赖关系（如先创建课程才能创建作业）

### 5.2 测试顺序
按照模块间的依赖关系，建议测试顺序为：
1. 认证（登录、验证码）
2. 测试数据初始化
3. 课程（获取课程、章节）
4. 学习进度、记录
5. 作业
6. 考试
7. 笔记
8. 资源
9. 成绩
10. 其他模块

---

## 6. 预期成果

- 所有硬编码userId已修复
- 完整的API测试文档
- 每个接口的测试结果
- 失败接口的错误信息
- 测试覆盖率报告
