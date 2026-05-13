# 智能化在线教学支持服务平台 - 学生中心

## 项目简介

这是一个功能完整的智能化在线教学支持服务平台的学生中心系统，包含用户认证、课程学习、作业、考试、成绩、笔记、资源、互动、问题中心、实验、实训、学习分析、智能推荐等模块。

## 技术栈

### 后端
- Spring Boot 3.2.0
- Spring Security + JWT
- MyBatis-Plus 3.5.5
- MySQL 8.0
- Redis
- Maven

### 前端
- React 18
- TypeScript
- Vite
- Ant Design 5
- Redux Toolkit
- React Router 6
- Axios

## 快速开始

### 环境要求
- JDK 17+
- Node.js 18+
- MySQL 8.0+
- Redis 6.0+

### 数据库准备

1. 确保 MySQL 服务已启动
2. 确保 Redis 服务已启动
3. 项目会在首次启动时自动创建测试用户

### 后端启动

1. 检查数据库和 Redis 配置（如需修改）
   ```bash
   # 编辑 backend/src/main/resources/application.yml
   ```

2. 启动后端服务
   ```bash
   cd backend
   mvn clean install
   mvn spring-boot:run
   ```

后端服务将在 http://localhost:8080 启动

### 前端启动

1. 安装依赖
   ```bash
   cd frontend
   npm install
   ```

2. 启动开发服务器
   ```bash
   npm run dev
   ```

前端服务将在 http://localhost:5173 启动

## 测试账号

系统启动后会自动创建以下测试账号：

| 学号 | 用户名 | 密码 | 姓名 |
|------|--------|------|------|
| 2024001 | admin | Admin@123 | 管理员 |
| 2024002 | student1 | Admin@123 | 张三 |

## 功能模块

### 1. 用户认证模块 (1.1 - 1.6)
- ✅ 用户注册
- ✅ 用户登录
- ✅ 图形验证码
- ✅ 短信验证码（模拟发送）
- ✅ JWT 认证
- ✅ 记住我功能
- ✅ 安全退出

### 2. 首页门户
- ✅ 欢迎页面
- ✅ 系统公告（演示数据）
- ✅ 待办事项（演示数据）
- ✅ 学习进度（演示数据）
- ✅ 响应式布局

## 开发说明

### 后端开发
- 主类: `StudentCenterApplication.java`
- 配置文件: `application.yml`
- API 接口前缀: `/api`
- 认证接口: `/api/auth/*`

### 前端开发
- 入口文件: `main.tsx`
- 开发服务器: `npm run dev`
- 构建生产版本: `npm run build`

## 功能验证流程

### 登录流程验证：
1. 访问 http://localhost:5173
2. 系统自动重定向到登录页面
3. 查看验证码是否正常显示
4. 点击验证码刷新是否正常
5. 使用测试账号 admin / Admin@123 登录
6. 验证码输入正确时是否可以成功登录
7. 登录成功后跳转到首页
8. 查看首页数据是否正常显示

### 注册流程验证：
1. 在登录页面点击"立即注册"
2. 填写注册信息：
   - 学号：2024003
   - 用户名：testuser
   - 姓名：测试用户
   - 手机号：13800138003
   - 邮箱：test@example.com
   - 密码：Test@1234
3. 点击"获取验证码"，查看后端控制台输出的验证码
4. 输入验证码并提交注册
5. 注册成功后跳转到登录页
6. 使用新账号登录

### 安全退出验证：
1. 登录成功后，在首页右上角点击用户头像
2. 选择退出登录
3. 确认是否成功跳转到登录页，并且 token 已清除

## 项目结构

```
student_center/
├── backend/                 # 后端项目
│   ├── src/
│   │   └── main/
│   │       ├── java/com/education/studentcenter/
│   │       │   ├── config/          # 配置类
│   │       │   ├── controller/      # 控制器
│   │       │   ├── dto/             # 数据传输对象
│   │       │   ├── entity/          # 实体类
│   │       │   ├── mapper/          # MyBatis Mapper
│   │       │   ├── service/         # 服务层
│   │       │   ├── util/            # 工具类
│   │       │   └── StudentCenterApplication.java
│   │       └── resources/
│   │           └── application.yml
│   └── pom.xml
├── frontend/                # 前端项目
│   ├── src/
│   │   ├── api/             # API 接口
│   │   ├── components/      # 组件
│   │   ├── pages/           # 页面
│   │   ├── store/           # Redux 状态管理
│   │   ├── utils/           # 工具函数
│   │   └── App.tsx
│   └── package.json
├── database/               # 数据库脚本
│   └── init.sql
└── README.md
```

## 常见问题

### 1. 验证码无法加载
- 确认后端服务已正常启动
- 检查浏览器控制台是否有跨域错误
- 查看后端日志是否有异常

### 2. 登录时提示密码错误
- 确认数据库中已创建测试用户（首次启动会自动创建）
- 确认输入的密码是: Admin@123
- 查看后端控制台的日志输出

### 3. 验证码错误
- 注意验证码的大小写不敏感
- 点击验证码刷新后再次尝试
- 确认 Redis 服务正常运行

### 4. 前端无法连接后端
- 确认后端已在 8080 端口启动
- 检查前端 .env 文件中的 API_BASE_URL 配置
- 查看浏览器网络请求的错误信息

## 许可证

MIT
