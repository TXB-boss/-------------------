# 后端API测试文档

## 测试概览

- **测试开始时间**: 2026-05-11
- **测试环境**: 本地开发环境
- **基础URL**: http://localhost:8080
- **总API数量**: 约130+

---

## 1. 认证模块 (AuthController)

### 1.1 获取验证码图片
- **接口路径**: GET /auth/captcha-info
- **请求方法**: GET
- **测试状态**: ✅ 通过
- **测试时间**: 2026-05-11
- **请求参数**: 无
- **响应数据**: 
  - captchaId: "4dc921b6-2a7f-43ce-a5ad-91278e8efe80"
  - image: "data:image/png;base64,..."
- **错误信息**: 

### 1.2 发送短信验证码
- **接口路径**: GET /auth/send-code
- **请求方法**: GET
- **测试状态**: ✅ 通过
- **测试时间**: 2026-05-11
- **请求参数**: 
  - phone: 手机号
  - type: 类型
- **响应数据**: 
  - code: 200
  - message: "success"
- **错误信息**: 

### 1.3 用户登录
- **接口路径**: POST /auth/login
- **请求方法**: POST
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **请求参数**: 
  - username: 用户名
  - password: 密码
  - captcha: 验证码
  - captchaId: 验证码ID
- **响应数据**: 
  - token: 临时token
  - userInfo: 用户信息
- **错误信息**: 

### 1.4 用户注册
- **接口路径**: POST /auth/register
- **请求方法**: POST
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **请求参数**: 
  - username: 用户名
  - password: 密码
  - confirmPassword: 确认密码
  - phone: 手机号
  - email: 邮箱
  - studentNo: 学号
  - realName: 真实姓名
  - code: 短信验证码
  - type: 类型
- **响应数据**: 
- **错误信息**: 

### 1.5 用户登出
- **接口路径**: POST /auth/logout
- **请求方法**: POST
- **测试状态**: ✅ 通过
- **测试时间**: 2026-05-11
- **请求参数**: 无
- **响应数据**: 
  - code: 200
  - message: "success"
- **错误信息**: 

---

## 2. 课程模块 (CourseController, ChapterController)

### 2.1 获取我的课程列表
- **接口路径**: GET /courses/my
- **请求方法**: GET
- **测试状态**: ✅ 通过
- **测试时间**: 2026-05-11
- **请求参数**: 
  - page: 页码 (默认: 1)
  - size: 每页条数 (默认: 12)
  - status: 状态 (可选)
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: Page<Map<String, Object>>
  - total: 2
  - records: 2门课程
- **错误信息**: 

### 2.2 获取课程详情
- **接口路径**: GET /courses/{id}
- **请求方法**: GET
- **测试状态**: ✅ 通过
- **测试时间**: 2026-05-11
- **路径参数**: 
  - id: 课程ID
- **响应数据**: Course
- **错误信息**: 

### 2.3 收藏/取消收藏课程
- **接口路径**: POST /courses/{id}/favorite
- **请求方法**: POST
- **测试状态**: ✅ 通过
- **测试时间**: 2026-05-11
- **路径参数**: 
  - id: 课程ID
- **请求参数**: 
  - isFavorite: 是否收藏
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: 
- **错误信息**: 

### 2.4 获取课程章节及小节
- **接口路径**: GET /courses/{courseId}/chapters
- **请求方法**: GET
- **测试状态**: ✅ 通过
- **测试时间**: 2026-05-11
- **路径参数**: 
  - courseId: 课程ID
- **响应数据**: List<Map<String, Object>>
  - 2个章节
- **错误信息**: 

### 2.5 完成章节
- **接口路径**: PUT /courses/chapters/{id}/complete
- **请求方法**: PUT
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **路径参数**: 
  - id: 章节ID
- **响应数据**: 
- **错误信息**: 

---

## 3. 作业模块 (HomeworkController)

### 3.1 获取我的作业列表
- **接口路径**: GET /homework/my
- **请求方法**: GET
- **测试状态**: ✅ 通过
- **测试时间**: 2026-05-11
- **请求参数**: 
  - page: 页码 (默认: 1)
  - size: 每页条数 (默认: 10)
  - courseId: 课程ID (可选)
  - status: 状态 (可选)
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: Page<Map<String, Object>>
  - records: 2个作业
- **错误信息**: 

### 3.2 获取作业详情
- **接口路径**: GET /homework/{id}
- **请求方法**: GET
- **测试状态**: ✅ 通过
- **测试时间**: 2026-05-11
- **路径参数**: 
  - id: 作业ID
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: Map<String, Object>
- **错误信息**: 

### 3.3 获取作业题目
- **接口路径**: GET /homework/{id}/questions
- **请求方法**: GET
- **测试状态**: ✅ 通过
- **测试时间**: 2026-05-11
- **路径参数**: 
  - id: 作业ID
- **响应数据**: List<HomeworkQuestion>
- **错误信息**: 

### 3.4 获取我的提交
- **接口路径**: GET /homework/{id}/submission
- **请求方法**: GET
- **测试状态**: ✅ 通过
- **测试时间**: 2026-05-11
- **路径参数**: 
  - id: 作业ID
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: HomeworkSubmission
- **错误信息**: 

### 3.5 保存草稿
- **接口路径**: POST /homework/{id}/draft
- **请求方法**: POST
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **路径参数**: 
  - id: 作业ID
- **请求体**: List<Map<String, Object>> answers
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: 
- **错误信息**: 

### 3.6 提交作业
- **接口路径**: POST /homework/{id}/submit
- **请求方法**: POST
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **路径参数**: 
  - id: 作业ID
- **请求体**: List<Map<String, Object>> answers
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: 
- **错误信息**: 

### 3.7 获取批改结果
- **接口路径**: GET /homework/submission/{submissionId}/result
- **请求方法**: GET
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **路径参数**: 
  - submissionId: 提交ID
- **响应数据**: Map<String, Object>
- **错误信息**: 

### 3.8 获取错题本
- **接口路径**: GET /homework/wrong-questions
- **请求方法**: GET
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **请求参数**: 
  - page: 页码 (默认: 1)
  - size: 每页条数 (默认: 10)
  - courseId: 课程ID (可选)
  - isMastered: 是否掌握 (可选)
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: Page<Map<String, Object>>
- **错误信息**: 

### 3.9 重试错题
- **接口路径**: POST /homework/wrong-questions/{id}/retry
- **请求方法**: POST
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **路径参数**: 
  - id: 错题ID
- **请求体**: Map<String, String> data (包含answer)
- **响应数据**: 
- **错误信息**: 

### 3.10 标记为已掌握
- **接口路径**: POST /homework/wrong-questions/{id}/mastered
- **请求方法**: POST
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **路径参数**: 
  - id: 错题ID
- **响应数据**: 
- **错误信息**: 

---

## 4. 考试模块 (ExamController)

### 4.1 获取我的考试列表
- **接口路径**: GET /exams/my
- **请求方法**: GET
- **测试状态**: ✅ 通过
- **测试时间**: 2026-05-11
- **请求参数**: 
  - page: 页码 (默认: 1)
  - size: 每页条数 (默认: 10)
  - courseId: 课程ID (可选)
  - status: 状态 (可选)
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: Page<Map<String, Object>>
  - records: 2个考试
- **错误信息**: 

### 4.2 获取考试详情
- **接口路径**: GET /exams/{id}
- **请求方法**: GET
- **测试状态**: ✅ 通过
- **测试时间**: 2026-05-11
- **路径参数**: 
  - id: 考试ID
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: Map<String, Object>
- **错误信息**: 

### 4.3 获取考试题目
- **接口路径**: GET /exams/{id}/questions
- **请求方法**: GET
- **测试状态**: ✅ 通过
- **测试时间**: 2026-05-11
- **路径参数**: 
  - id: 考试ID
- **响应数据**: List<ExamQuestion>
- **错误信息**: 

### 4.4 进入考试
- **接口路径**: POST /exams/{id}/enter
- **请求方法**: POST
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **路径参数**: 
  - id: 考试ID
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: Map<String, Object>
- **错误信息**: 

### 4.5 保存答案
- **接口路径**: POST /exams/answer/save
- **请求方法**: POST
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **请求体**: Map<String, Object> data
  - recordId: 考试记录ID
  - questionId: 题目ID
  - answer: 答案 (可选)
  - isMarked: 是否标记 (可选)
- **响应数据**: 
- **错误信息**: 

### 4.6 提交考试
- **接口路径**: POST /exams/{recordId}/submit
- **请求方法**: POST
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **路径参数**: 
  - recordId: 考试记录ID
- **响应数据**: 
- **错误信息**: 

### 4.7 获取考试结果
- **接口路径**: GET /exams/{id}/result
- **请求方法**: GET
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **路径参数**: 
  - id: 考试ID
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: Map<String, Object>
- **错误信息**: 

### 4.8 记录考试行为
- **接口路径**: POST /exams/action/log
- **请求方法**: POST
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **请求体**: Map<String, Object> data
  - recordId: 考试记录ID
  - actionType: 行为类型
  - details: 详情 (可选)
- **响应数据**: 
- **错误信息**: 

---

## 5. 笔记模块 (NoteController)

### 5.1 获取我的笔记列表
- **接口路径**: GET /notes/my
- **请求方法**: GET
- **测试状态**: ✅ 通过
- **测试时间**: 2026-05-11
- **请求参数**: 
  - page: 页码 (默认: 1)
  - size: 每页条数 (默认: 10)
  - courseId: 课程ID (可选)
  - keyword: 关键词 (可选)
  - tagId: 标签ID (可选)
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: Page<Map<String, Object>>
  - records: 1个笔记
- **错误信息**: 

### 5.2 获取笔记详情
- **接口路径**: GET /notes/{id}
- **请求方法**: GET
- **测试状态**: ✅ 通过
- **测试时间**: 2026-05-11
- **路径参数**: 
  - id: 笔记ID
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: Map<String, Object>
- **错误信息**: 

### 5.3 创建笔记
- **接口路径**: POST /notes
- **请求方法**: POST
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **请求体**: Map<String, Object> request
  - title: 标题
  - content: 内容
  - courseId: 课程ID (可选)
  - chapterId: 章节ID (可选)
  - sectionId: 小节ID (可选)
  - knowledgePointId: 知识点ID (可选)
  - tagIds: 标签ID列表 (可选)
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: Note
- **错误信息**: 

### 5.4 更新笔记
- **接口路径**: PUT /notes/{id}
- **请求方法**: PUT
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **路径参数**: 
  - id: 笔记ID
- **请求体**: Map<String, Object> request
  - title: 标题
  - content: 内容
  - courseId: 课程ID (可选)
  - chapterId: 章节ID (可选)
  - sectionId: 小节ID (可选)
  - knowledgePointId: 知识点ID (可选)
  - tagIds: 标签ID列表 (可选)
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: Note
- **错误信息**: 

### 5.5 删除笔记
- **接口路径**: DELETE /notes/{id}
- **请求方法**: DELETE
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **路径参数**: 
  - id: 笔记ID
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: 
- **错误信息**: 

### 5.6 切换置顶状态
- **接口路径**: POST /notes/{id}/toggle-top
- **请求方法**: POST
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **路径参数**: 
  - id: 笔记ID
- **请求体**: Map<String, Boolean> request (isTop)
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: 
- **错误信息**: 

### 5.7 获取笔记历史版本
- **接口路径**: GET /notes/{id}/history
- **请求方法**: GET
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **路径参数**: 
  - id: 笔记ID
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: List<NoteHistory>
- **错误信息**: 

### 5.8 恢复笔记历史版本
- **接口路径**: POST /notes/{id}/restore/{historyId}
- **请求方法**: POST
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **路径参数**: 
  - id: 笔记ID
  - historyId: 历史版本ID
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: 
- **错误信息**: 

### 5.9 分享笔记
- **接口路径**: POST /notes/{id}/share
- **请求方法**: POST
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **路径参数**: 
  - id: 笔记ID
- **请求体**: Map<String, Boolean> request (isPublic)
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: Map<String, Object>
- **错误信息**: 

### 5.10 获取分享的笔记
- **接口路径**: GET /notes/shared/{shareToken}
- **请求方法**: GET
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **路径参数**: 
  - shareToken: 分享token
- **响应数据**: Note
- **错误信息**: 

### 5.11 获取我的标签
- **接口路径**: GET /notes/tags/my
- **请求方法**: GET
- **测试状态**: ✅ 通过
- **测试时间**: 2026-05-11
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: List<NoteTag>
  - 1个标签
- **错误信息**: 

### 5.12 创建标签
- **接口路径**: POST /notes/tags
- **请求方法**: POST
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **请求体**: NoteTag tag
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: NoteTag
- **错误信息**: 

### 5.13 删除标签
- **接口路径**: DELETE /notes/tags/{tagId}
- **请求方法**: DELETE
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **路径参数**: 
  - tagId: 标签ID
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: 
- **错误信息**: 

---

## 6. 资源模块 (ResourceController)

### 6.1 获取资源详情
- **接口路径**: GET /resources/{id}
- **请求方法**: GET
- **测试状态**: ✅ 通过
- **测试时间**: 2026-05-11
- **路径参数**: 
  - id: 资源ID
- **响应数据**: Section
- **错误信息**: 

### 6.2 更新学习进度
- **接口路径**: PUT /resources/{id}/progress
- **请求方法**: PUT
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **路径参数**: 
  - id: 资源ID
- **请求参数**: 
  - position: 播放位置
  - duration: 时长 (可选)
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: 
- **错误信息**: 

### 6.3 获取资源列表
- **接口路径**: GET /resources/list
- **请求方法**: GET
- **测试状态**: ✅ 通过
- **测试时间**: 2026-05-11
- **请求参数**: 
  - page: 页码 (默认: 1)
  - size: 每页条数 (默认: 10)
  - type: 类型 (可选)
  - categoryId: 分类ID (可选)
  - courseId: 课程ID (可选)
- **响应数据**: Page<Resource>
- **错误信息**: 

### 6.4 获取资源详情
- **接口路径**: GET /resources/detail/{id}
- **请求方法**: GET
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **路径参数**: 
  - id: 资源ID
- **响应数据**: Resource
- **错误信息**: 

### 6.5 搜索资源
- **接口路径**: GET /resources/search
- **请求方法**: GET
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **请求参数**: 
  - keyword: 关键词
  - page: 页码 (默认: 1)
  - size: 每页条数 (默认: 10)
- **响应数据**: Page<Resource>
- **错误信息**: 

### 6.6 获取知识点树
- **接口路径**: GET /resources/knowledge-points/tree
- **请求方法**: GET
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **响应数据**: List<KnowledgePoint>
- **错误信息**: 

### 6.7 获取分类树
- **接口路径**: GET /resources/categories/tree
- **请求方法**: GET
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **响应数据**: List<ResourceCategory>
- **错误信息**: 

### 6.8 添加收藏
- **接口路径**: POST /resources/{id}/favorite
- **请求方法**: POST
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **路径参数**: 
  - id: 资源ID
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: 
- **错误信息**: 

### 6.9 取消收藏
- **接口路径**: DELETE /resources/{id}/favorite
- **请求方法**: DELETE
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **路径参数**: 
  - id: 资源ID
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: 
- **错误信息**: 

### 6.10 检查是否已收藏
- **接口路径**: GET /resources/{id}/favorite/check
- **请求方法**: GET
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **路径参数**: 
  - id: 资源ID
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: Boolean
- **错误信息**: 

### 6.11 获取我的收藏
- **接口路径**: GET /resources/favorites
- **请求方法**: GET
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **请求参数**: 
  - page: 页码 (默认: 1)
  - size: 每页条数 (默认: 10)
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: Page<ResourceFavorite>
- **错误信息**: 

### 6.12 添加浏览历史
- **接口路径**: POST /resources/{id}/history
- **请求方法**: POST
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **路径参数**: 
  - id: 资源ID
- **请求参数**: 
  - viewDuration: 观看时长 (可选)
  - lastPosition: 最后观看位置 (可选)
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: 
- **错误信息**: 

### 6.13 获取浏览历史
- **接口路径**: GET /resources/history
- **请求方法**: GET
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **请求参数**: 
  - page: 页码 (默认: 1)
  - size: 每页条数 (默认: 10)
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: Page<ResourceHistory>
- **错误信息**: 

### 6.14 清空浏览历史
- **接口路径**: DELETE /resources/history
- **请求方法**: DELETE
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: 
- **错误信息**: 

---

## 7. 成绩模块 (ScoreController)

### 7.1 获取课程成绩
- **接口路径**: GET /scores/course
- **请求方法**: GET
- **测试状态**: ✅ 通过
- **测试时间**: 2026-05-11
- **请求参数**: 
  - page: 页码 (默认: 1)
  - size: 每页条数 (默认: 10)
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: Page<Score>
- **错误信息**: 

### 7.2 获取作业成绩
- **接口路径**: GET /scores/homework
- **请求方法**: GET
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **请求参数**: 
  - page: 页码 (默认: 1)
  - size: 每页条数 (默认: 10)
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: Page<Score>
- **错误信息**: 

### 7.3 获取考试成绩
- **接口路径**: GET /scores/exam
- **请求方法**: GET
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **请求参数**: 
  - page: 页码 (默认: 1)
  - size: 每页条数 (默认: 10)
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: Page<Score>
- **错误信息**: 

### 7.4 获取实验成绩
- **接口路径**: GET /scores/experiment
- **请求方法**: GET
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **请求参数**: 
  - page: 页码 (默认: 1)
  - size: 每页条数 (默认: 10)
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: Page<Score>
- **错误信息**: 

### 7.5 获取实训成绩
- **接口路径**: GET /scores/training
- **请求方法**: GET
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **请求参数**: 
  - page: 页码 (默认: 1)
  - size: 每页条数 (默认: 10)
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: Page<Score>
- **错误信息**: 

### 7.6 获取成绩统计
- **接口路径**: GET /scores/statistics
- **请求方法**: GET
- **测试状态**: ✅ 通过
- **测试时间**: 2026-05-11
- **请求参数**: 
  - courseId: 课程ID (可选)
  - type: 类型 (可选)
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: Map<String, Object>
- **错误信息**: 

### 7.7 获取成绩单
- **接口路径**: GET /scores/transcript
- **请求方法**: GET
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **请求参数**: 
  - semester: 学期 (可选)
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: Map<String, Object>
- **错误信息**: 

### 7.8 下载成绩单PDF
- **接口路径**: GET /scores/transcript/pdf
- **请求方法**: GET
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **请求参数**: 
  - semester: 学期 (可选)
- **响应数据**: 
- **错误信息**: 

### 7.9 提交成绩申诉
- **接口路径**: POST /scores/appeal
- **请求方法**: POST
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **请求体**: ScoreAppeal appeal
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: 
- **错误信息**: 

### 7.10 获取我的申诉列表
- **接口路径**: GET /scores/appeals/my
- **请求方法**: GET
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **请求参数**: 
  - page: 页码 (默认: 1)
  - size: 每页条数 (默认: 10)
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: Page<ScoreAppeal>
- **错误信息**: 

---

## 8. 论坛模块 (ForumController)

### 8.1 获取课程帖子列表
- **接口路径**: GET /forum/posts/course/{courseId}
- **请求方法**: GET
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **路径参数**: 
  - courseId: 课程ID
- **请求参数**: 
  - page: 页码 (默认: 1)
  - size: 每页条数 (默认: 10)
- **响应数据**: Page<ForumPost>
- **错误信息**: 

### 8.2 获取帖子详情
- **接口路径**: GET /forum/posts/{id}
- **请求方法**: GET
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **路径参数**: 
  - id: 帖子ID
- **响应数据**: ForumPost
- **错误信息**: 

### 8.3 创建帖子
- **接口路径**: POST /forum/posts
- **请求方法**: POST
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **请求体**: ForumPost post
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: 
- **错误信息**: 

### 8.4 回复帖子
- **接口路径**: POST /forum/posts/reply
- **请求方法**: POST
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **请求体**: ForumReply reply
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: 
- **错误信息**: 

---

## 9. 学习小组模块 (StudyGroupController)

### 9.1 获取学习小组列表
- **接口路径**: GET /api/study-groups
- **请求方法**: GET
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: List<StudyGroup>
- **错误信息**: 

### 9.2 获取学习小组详情
- **接口路径**: GET /api/study-groups/{id}
- **请求方法**: GET
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **路径参数**: 
  - id: 小组ID
- **响应数据**: StudyGroup
- **错误信息**: 

### 9.3 创建学习小组
- **接口路径**: POST /api/study-groups
- **请求方法**: POST
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **请求体**: StudyGroup group
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: StudyGroup
- **错误信息**: 

### 9.4 邀请成员
- **接口路径**: POST /api/study-groups/{id}/members
- **请求方法**: POST
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **路径参数**: 
  - id: 小组ID
- **请求体**: StudyGroupMember member
- **响应数据**: 
- **错误信息**: 

### 9.5 移除成员
- **接口路径**: DELETE /api/study-groups/{id}/members/{userId}
- **请求方法**: DELETE
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **路径参数**: 
  - id: 小组ID
  - userId: 用户ID
- **响应数据**: 
- **错误信息**: 

### 9.6 获取小组公告
- **接口路径**: GET /api/study-groups/{id}/announcements
- **请求方法**: GET
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **路径参数**: 
  - id: 小组ID
- **响应数据**: List<GroupAnnouncement>
- **错误信息**: 

### 9.7 获取小组任务
- **接口路径**: GET /api/study-groups/{id}/tasks
- **请求方法**: GET
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **路径参数**: 
  - id: 小组ID
- **响应数据**: List<GroupTask>
- **错误信息**: 

---

## 10. 小组协作模块 (GroupCollaborationController)

### 10.1 获取小组笔记
- **接口路径**: GET /api/study-groups/{id}/notes
- **请求方法**: GET
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **路径参数**: 
  - id: 小组ID
- **响应数据**: List<GroupCollaborativeNote>
- **错误信息**: 

### 10.2 创建小组笔记
- **接口路径**: POST /api/study-groups/{id}/notes
- **请求方法**: POST
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **路径参数**: 
  - id: 小组ID
- **请求体**: GroupCollaborativeNote note
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: GroupCollaborativeNote
- **错误信息**: 

### 10.3 获取小组资源
- **接口路径**: GET /api/study-groups/{id}/resources
- **请求方法**: GET
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **路径参数**: 
  - id: 小组ID
- **响应数据**: List<GroupSharedResource>
- **错误信息**: 

### 10.4 上传小组资源
- **接口路径**: POST /api/study-groups/{id}/resources
- **请求方法**: POST
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **路径参数**: 
  - id: 小组ID
- **请求体**: GroupSharedResource resource
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: GroupSharedResource
- **错误信息**: 

### 10.5 获取小组讨论
- **接口路径**: GET /api/study-groups/{id}/discussions
- **请求方法**: GET
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **路径参数**: 
  - id: 小组ID
- **响应数据**: List<GroupDiscussion>
- **错误信息**: 

### 10.6 创建小组讨论
- **接口路径**: POST /api/study-groups/{id}/discussions
- **请求方法**: POST
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **路径参数**: 
  - id: 小组ID
- **请求体**: GroupDiscussion discussion
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: GroupDiscussion
- **错误信息**: 

---

## 11. 小组互评模块 (GroupPeerReviewController)

### 11.1 获取小组互评列表
- **接口路径**: GET /api/study-groups/{id}/peer-reviews
- **请求方法**: GET
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **路径参数**: 
  - id: 小组ID
- **响应数据**: List<GroupPeerReview>
- **错误信息**: 

### 11.2 创建小组互评
- **接口路径**: POST /api/study-groups/{id}/peer-reviews
- **请求方法**: POST
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **路径参数**: 
  - id: 小组ID
- **请求体**: GroupPeerReview review
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: GroupPeerReview
- **错误信息**: 

### 11.3 提交互评
- **接口路径**: POST /api/study-groups/{id}/peer-reviews/{reviewId}/submit
- **请求方法**: POST
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **路径参数**: 
  - id: 小组ID
  - reviewId: 互评ID
- **请求体**: GroupPeerReviewItem item
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: 
- **错误信息**: 

### 11.4 获取互评报告
- **接口路径**: GET /api/study-groups/{id}/peer-reviews/{reviewId}/report
- **请求方法**: GET
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **路径参数**: 
  - id: 小组ID
  - reviewId: 互评ID
- **响应数据**: List<GroupPeerReviewItem>
- **错误信息**: 

---

## 12. 学习路径模块 (LearningPathController)

### 12.1 获取学习习惯
- **接口路径**: GET /api/learning-path/habits
- **请求方法**: GET
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: LearningHabit
- **错误信息**: 

### 12.2 保存学习习惯
- **接口路径**: POST /api/learning-path/habits
- **请求方法**: POST
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **请求体**: LearningHabit habit
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: LearningHabit
- **错误信息**: 

### 12.3 获取学习目标
- **接口路径**: GET /api/learning-path/goals
- **请求方法**: GET
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: List<LearningGoal>
- **错误信息**: 

### 12.4 创建学习目标
- **接口路径**: POST /api/learning-path/goals
- **请求方法**: POST
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **请求体**: LearningGoal goal
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: LearningGoal
- **错误信息**: 

### 12.5 获取学习路径列表
- **接口路径**: GET /api/learning-path
- **请求方法**: GET
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: List<LearningPath>
- **错误信息**: 

### 12.6 获取学习路径详情
- **接口路径**: GET /api/learning-path/{id}
- **请求方法**: GET
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **路径参数**: 
  - id: 路径ID
- **响应数据**: LearningPath
- **错误信息**: 

### 12.7 获取学习路径节点
- **接口路径**: GET /api/learning-path/{id}/nodes
- **请求方法**: GET
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **路径参数**: 
  - id: 路径ID
- **响应数据**: List<LearningPathNode>
- **错误信息**: 

### 12.8 生成学习路径
- **接口路径**: POST /api/learning-path/generate
- **请求方法**: POST
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **请求体**: LearningPath path
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: LearningPath
- **错误信息**: 

### 12.9 获取路径进度
- **接口路径**: GET /api/learning-path/{id}/progress
- **请求方法**: GET
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **路径参数**: 
  - id: 路径ID
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: List<LearningPathProgress>
- **错误信息**: 

### 12.10 完成路径节点
- **接口路径**: POST /api/learning-path/{id}/complete
- **请求方法**: POST
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **路径参数**: 
  - id: 路径ID
- **请求体**: LearningPathProgress progress
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: 
- **错误信息**: 

---

## 13. 学习分析模块 (LearningAnalysisController)

### 13.1 获取学习画像
- **接口路径**: GET /analysis/profile
- **请求方法**: GET
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: LearningProfile
- **错误信息**: 

### 13.2 获取学习行为
- **接口路径**: GET /analysis/behaviors
- **请求方法**: GET
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: List<LearningBehavior>
- **错误信息**: 

### 13.3 获取学习统计
- **接口路径**: GET /analysis/statistics
- **请求方法**: GET
- **测试状态**: ✅ 通过
- **测试时间**: 2026-05-11
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: Map<String, Object>
- **错误信息**: 

### 13.4 获取知识点掌握情况
- **接口路径**: GET /analysis/knowledge-mastery
- **请求方法**: GET
- **测试状态**: ✅ 通过
- **测试时间**: 2026-05-11
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: List<Map<String, Object>>
- **错误信息**: 

### 13.5 获取学习建议
- **接口路径**: GET /analysis/suggestions
- **请求方法**: GET
- **测试状态**: ✅ 通过
- **测试时间**: 2026-05-11
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: List<String>
- **错误信息**: 

---

## 14. 消息模块 (MessageController)

### 14.1 获取我的消息
- **接口路径**: GET /messages/my
- **请求方法**: GET
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **请求参数**: 
  - type: 类型 (可选)
  - page: 页码 (默认: 1)
  - size: 每页条数 (默认: 10)
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: Page<Message>
- **错误信息**: 

### 14.2 获取未读消息数量
- **接口路径**: GET /messages/unread/count
- **请求方法**: GET
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: Integer
- **错误信息**: 

### 14.3 标记消息为已读
- **接口路径**: PUT /messages/{id}/read
- **请求方法**: PUT
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **路径参数**: 
  - id: 消息ID
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: 
- **错误信息**: 

### 14.4 标记所有消息为已读
- **接口路径**: PUT /messages/read-all
- **请求方法**: PUT
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: 
- **错误信息**: 

---

## 15. 实验模块 (ExperimentController)

### 15.1 获取我的实验列表
- **接口路径**: GET /experiments/my
- **请求方法**: GET
- **测试状态**: ✅ 通过
- **测试时间**: 2026-05-11
- **请求参数**: 
  - page: 页码 (默认: 1)
  - size: 每页条数 (默认: 10)
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: Page<Experiment>
- **错误信息**: 

### 15.2 获取实验详情
- **接口路径**: GET /experiments/{id}
- **请求方法**: GET
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **路径参数**: 
  - id: 实验ID
- **响应数据**: Experiment
- **错误信息**: 

### 15.3 开始实验
- **接口路径**: POST /experiments/{id}/start
- **请求方法**: POST
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **路径参数**: 
  - id: 实验ID
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: 
- **错误信息**: 

### 15.4 提交实验报告
- **接口路径**: POST /experiments/tasks/{taskId}/submit
- **请求方法**: POST
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **路径参数**: 
  - taskId: 任务ID
- **请求参数**: 
  - reportUrl: 报告URL
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: 
- **错误信息**: 

### 15.5 获取我的实验任务
- **接口路径**: GET /experiments/tasks/my
- **请求方法**: GET
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **请求参数**: 
  - page: 页码 (默认: 1)
  - size: 每页条数 (默认: 10)
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: Page<ExperimentTask>
- **错误信息**: 

### 15.6 获取实验任务详情
- **接口路径**: GET /experiments/tasks/{taskId}
- **请求方法**: GET
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **路径参数**: 
  - taskId: 任务ID
- **响应数据**: ExperimentTask
- **错误信息**: 

---

## 16. 实训模块 (TrainingController)

### 16.1 获取我的实训列表
- **接口路径**: GET /trainings/my
- **请求方法**: GET
- **测试状态**: ✅ 通过
- **测试时间**: 2026-05-11
- **请求参数**: 
  - page: 页码 (默认: 1)
  - size: 每页条数 (默认: 10)
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: Page<Training>
- **错误信息**: 

### 16.2 获取实训详情
- **接口路径**: GET /trainings/{id}
- **请求方法**: GET
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **路径参数**: 
  - id: 实训ID
- **响应数据**: Training
- **错误信息**: 

### 16.3 创建团队
- **接口路径**: POST /trainings/{trainingId}/teams
- **请求方法**: POST
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **路径参数**: 
  - trainingId: 实训ID
- **请求参数**: 
  - teamName: 团队名称
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: Team
- **错误信息**: 

### 16.4 获取我的团队
- **接口路径**: GET /trainings/{trainingId}/my-team
- **请求方法**: GET
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **路径参数**: 
  - trainingId: 实训ID
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: Team
- **错误信息**: 

---

## 17. 推荐模块 (RecommendationController)

### 17.1 获取推荐列表
- **接口路径**: GET /recommendations
- **请求方法**: GET
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **请求参数**: 
  - page: 页码 (默认: 1)
  - size: 每页条数 (默认: 10)
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: Page<Recommendation>
- **错误信息**: 

### 17.2 获取推荐课程
- **接口路径**: GET /recommendations/courses
- **请求方法**: GET
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: List<Map<String, Object>>
- **错误信息**: 

### 17.3 获取推荐资源
- **接口路径**: GET /recommendations/resources
- **请求方法**: GET
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: List<Map<String, Object>>
- **错误信息**: 

### 17.4 获取学习预警
- **接口路径**: GET /recommendations/warnings
- **请求方法**: GET
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: List<String>
- **错误信息**: 

---

## 18. FAQ模块 (FAQController)

### 18.1 获取热门FAQ
- **接口路径**: GET /faq/hot
- **请求方法**: GET
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **请求参数**: 
  - page: 页码 (默认: 1)
  - size: 每页条数 (默认: 10)
- **响应数据**: Page<FAQ>
- **错误信息**: 

### 18.2 按分类获取FAQ
- **接口路径**: GET /faq/category/{category}
- **请求方法**: GET
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **路径参数**: 
  - category: 分类
- **请求参数**: 
  - page: 页码 (默认: 1)
  - size: 每页条数 (默认: 10)
- **响应数据**: Page<FAQ>
- **错误信息**: 

### 18.3 搜索FAQ
- **接口路径**: GET /faq/search
- **请求方法**: GET
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **请求参数**: 
  - keyword: 关键词
  - page: 页码 (默认: 1)
  - size: 每页条数 (默认: 10)
- **响应数据**: Page<FAQ>
- **错误信息**: 

### 18.4 获取FAQ详情
- **接口路径**: GET /faq/{id}
- **请求方法**: GET
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **路径参数**: 
  - id: FAQ ID
- **响应数据**: FAQ
- **错误信息**: 

---

## 19. 评论模块 (CommentController)

### 19.1 获取课程评论
- **接口路径**: GET /comments/course/{courseId}
- **请求方法**: GET
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **路径参数**: 
  - courseId: 课程ID
- **请求参数**: 
  - page: 页码 (默认: 1)
  - size: 每页条数 (默认: 10)
- **响应数据**: Page<Comment>
- **错误信息**: 

### 19.2 添加评论
- **接口路径**: POST /comments
- **请求方法**: POST
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **请求体**: Comment comment
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: 
- **错误信息**: 

### 19.3 删除评论
- **接口路径**: DELETE /comments/{id}
- **请求方法**: DELETE
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **路径参数**: 
  - id: 评论ID
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: 
- **错误信息**: 

### 19.4 点赞评论
- **接口路径**: POST /comments/{id}/like
- **请求方法**: POST
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **路径参数**: 
  - id: 评论ID
- **响应数据**: 
- **错误信息**: 

---

## 20. 学习记录模块 (LearningController)

### 20.1 保存学习进度
- **接口路径**: POST /learning/progress
- **请求方法**: POST
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **请求体**: Map<String, Object> params
  - sectionId: 小节ID
  - position: 位置
  - duration: 时长 (可选)
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: 
- **错误信息**: 

### 20.2 获取课程进度
- **接口路径**: GET /learning/progress/{courseId}
- **请求方法**: GET
- **测试状态**: ❌ 失败
- **测试时间**: 2026-05-11
- **路径参数**: 
  - courseId: 课程ID
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: Map<String, Object>
- **错误信息**: 

### 20.3 获取学习记录
- **接口路径**: GET /learning/records
- **请求方法**: GET
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **请求参数**: 
  - courseId: 课程ID (可选)
  - startTime: 开始时间 (可选)
  - endTime: 结束时间 (可选)
  - page: 页码 (默认: 1)
  - size: 每页条数 (默认: 10)
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: Page<LearningBehavior>
- **错误信息**: 

### 20.4 导出学习记录
- **接口路径**: GET /learning/records/export
- **请求方法**: GET
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **请求参数**: 
  - courseId: 课程ID (可选)
  - startTime: 开始时间 (可选)
  - endTime: 结束时间 (可选)
- **响应数据**: 
- **错误信息**: 

---

## 21. 问题模块 (ProblemController)

### 21.1 获取我的问题列表
- **接口路径**: GET /problems/my
- **请求方法**: GET
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **请求参数**: 
  - page: 页码 (默认: 1)
  - size: 每页条数 (默认: 10)
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: Page<Problem>
- **错误信息**: 

### 21.2 搜索问题
- **接口路径**: GET /problems/search
- **请求方法**: GET
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **请求参数**: 
  - keyword: 关键词 (可选)
  - category: 分类 (可选)
  - status: 状态 (可选)
  - page: 页码 (默认: 1)
  - size: 每页条数 (默认: 10)
- **响应数据**: Page<Problem>
- **错误信息**: 

### 21.3 提交问题
- **接口路径**: POST /problems
- **请求方法**: POST
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **请求体**: Problem problem
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: 
- **错误信息**: 

### 21.4 获取问题详情
- **接口路径**: GET /problems/{id}
- **请求方法**: GET
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **路径参数**: 
  - id: 问题ID
- **响应数据**: Problem
- **错误信息**: 

---

## 22. 问答模块 (QuestionController)

### 22.1 获取课程问答列表
- **接口路径**: GET /questions/course/{courseId}
- **请求方法**: GET
- **测试状态**: ✅ 通过
- **测试时间**: 2026-05-11
- **路径参数**: 
  - courseId: 课程ID
- **请求参数**: 
  - page: 页码 (默认: 1)
  - size: 每页条数 (默认: 10)
- **响应数据**: Page<Question>
- **错误信息**: 

### 22.2 获取我的问答
- **接口路径**: GET /questions/my
- **请求方法**: GET
- **测试状态**: ✅ 通过
- **测试时间**: 2026-05-11
- **请求参数**: 
  - page: 页码 (默认: 1)
  - size: 每页条数 (默认: 10)
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: Page<Question>
- **错误信息**: 

### 22.3 获取问题详情
- **接口路径**: GET /questions/{id}
- **请求方法**: GET
- **测试状态**: ❌ 失败
- **测试时间**: 2026-05-11
- **路径参数**: 
  - id: 问题ID
- **响应数据**: Question
- **错误信息**: 

### 22.4 提问
- **接口路径**: POST /questions
- **请求方法**: POST
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **请求体**: Question question
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: 
- **错误信息**: 

### 22.5 回答问题
- **接口路径**: POST /questions/answer
- **请求方法**: POST
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **请求体**: Answer answer
- **请求头**: 
  - userId: 用户ID (可选，默认1L)
- **响应数据**: 
- **错误信息**: 

### 22.6 采纳回答
- **接口路径**: PUT /questions/{questionId}/accept/{answerId}
- **请求方法**: PUT
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **路径参数**: 
  - questionId: 问题ID
  - answerId: 回答ID
- **响应数据**: 
- **错误信息**: 

---

## 23. 测试数据模块 (TestController, TestDataController)

### 23.1 测试接口
- **接口路径**: GET /test/hello
- **请求方法**: GET
- **测试状态**: ✅ 通过
- **测试时间**: 2026-05-11
- **请求参数**: 无
- **响应数据**: 
  - message: "Hello World!"
  - status: "success"
- **错误信息**: 

### 23.2 初始化测试数据
- **接口路径**: POST /test/init-data
- **请求方法**: POST
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **请求参数**: 无
- **响应数据**: 
- **错误信息**: 

### 23.3 清除测试数据
- **接口路径**: DELETE /test/clear-data
- **请求方法**: DELETE
- **测试状态**: ⏳ 待测试
- **测试时间**: 
- **请求参数**: 无
- **响应数据**: 
- **错误信息**: 

---

## 测试统计汇总

| 统计项 | 数量 |
|--------|------|
| 总API数 | ~130+ |
| 已测试 | 34 |
| 通过 | 27 |
| 失败 | 7 |
| 待测试 | ~96+ |
| 通过率 | 20.8% |

---

## 使用说明

### 测试前置条件
1. 确保后端服务已启动
2. 首先调用 `/test/init-data` 初始化测试数据
3. 使用 `/auth/captcha-info` 获取验证码
4. 使用 `/auth/login` 登录获取token（当前系统使用临时token）

### 测试建议顺序
1. 认证模块（登录、验证码）
2. 测试数据初始化
3. 课程模块（获取课程、章节）
4. 学习进度、记录
5. 作业
6. 考试
7. 笔记
8. 资源
9. 成绩
10. 其他模块

### 用户ID说明
- 所有需要用户认证的接口都支持通过请求头 `userId` 传递用户ID
- 如果不传递，默认使用 `1L`
- 这是为了向后兼容，为后续集成Spring Security做准备

### 测试文档维护
- 每次测试后更新对应API的状态
- 失败时记录详细的错误信息
- 定期更新测试统计汇总
