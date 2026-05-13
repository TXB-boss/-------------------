import { Layout, Menu, Avatar, Dropdown, Space, Badge } from 'antd'
import { useNavigate, useLocation } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { RootState, AppDispatch } from '../../store'
import { logout } from '../../store/slices/userSlice'
import { fetchUnreadCount } from '../../store/slices/notificationSlice'
import {
  HomeOutlined,
  BookOutlined,
  FileTextOutlined,
  SafetyCertificateOutlined,
  EditOutlined,
  FolderOpenOutlined,
  MessageOutlined,
  QuestionCircleOutlined,
  UserOutlined,
  SettingOutlined,
  BellOutlined,
  LogoutOutlined,
  CloseCircleOutlined,
  TrophyOutlined,
  ExperimentOutlined,
  BuildOutlined,
  BarChartOutlined,
  ThunderboltOutlined,
  RocketOutlined,
  TeamOutlined
} from '@ant-design/icons'
import { useState, useEffect } from 'react'

const { Header, Sider, Content } = Layout

const menuItems = [
  { key: '/', icon: <HomeOutlined />, label: '首页' },
  { key: '/courses', icon: <BookOutlined />, label: '课程中心' },
  { key: '/learning-records', icon: <FileTextOutlined />, label: '学习记录' },
  { key: '/homework', icon: <FileTextOutlined />, label: '作业中心' },
  { key: '/wrong-questions', icon: <CloseCircleOutlined />, label: '错题本' },
  { key: '/exams', icon: <SafetyCertificateOutlined />, label: '考试中心' },
  { 
    key: '/scores', 
    icon: <TrophyOutlined />, 
    label: '成绩中心',
    children: [
      { key: '/scores/query', label: '成绩查询' },
      { key: '/scores/statistics', label: '成绩统计' },
      { key: '/scores/transcript', label: '成绩单' },
      { key: '/scores/appeal', label: '成绩申诉' },
    ]
  },
  { key: '/notes', icon: <EditOutlined />, label: '我的笔记' },
  { 
    key: '/resources', 
    icon: <FolderOpenOutlined />, 
    label: '资源中心',
    children: [
      { key: '/resources/knowledge-points', label: '知识点浏览' },
      { key: '/resources/list', label: '资料查阅' },
      { key: '/resources/favorites-history', label: '收藏与历史' },
    ]
  },
  { 
    key: '/interaction', 
    icon: <MessageOutlined />, 
    label: '互动中心',
    children: [
      { key: '/interaction/comments', label: '课程评价' },
      { key: '/interaction/messages', label: '消息中心' },
      { key: '/interaction/forum', label: '讨论区' },
    ]
  },
  { 
    key: '/questions', 
    icon: <QuestionCircleOutlined />, 
    label: '问题中心',
    children: [
      { key: '/problem/ask', label: '我要提问' },
      { key: '/problem/list', label: '问题列表' },
      { key: '/problem/faq', label: '常见问题' },
    ]
  },
  { key: '/experiment', icon: <ExperimentOutlined />, label: '实验中心' },
  { key: '/training', icon: <BuildOutlined />, label: '实训中心' },
  { 
    key: '/analysis', 
    icon: <BarChartOutlined />, 
    label: '学习分析',
    children: [
      { key: '/analysis/profile', label: '学习画像' },
      { key: '/analysis/statistics', label: '学习统计' },
      { key: '/analysis/knowledge', label: '知识诊断' },
      { key: '/analysis/goals', label: '学习目标' },
      { key: '/analysis/habits', label: '学习习惯' },
      { key: '/analysis/warnings', label: '学习警告' },
    ]
  },
  { key: '/recommendation', icon: <ThunderboltOutlined />, label: '智能推荐' },
  { key: '/learning-path', icon: <RocketOutlined />, label: '学习路径' },
  { key: '/study-groups', icon: <TeamOutlined />, label: '协作学习' },
]

export default function MainLayout({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate()
  const location = useLocation()
  const dispatch = useDispatch<AppDispatch>()
  const userInfo = useSelector((state: RootState) => state.user.userInfo)
  const unreadCount = useSelector((state: RootState) => state.notification.unreadCount)
  const [collapsed, setCollapsed] = useState(false)

  useEffect(() => {
    dispatch(fetchUnreadCount())
  }, [dispatch])

  const handleLogout = () => {
    dispatch(logout())
    navigate('/login')
  }

  const handleBellClick = () => {
    navigate('/interaction/messages')
  }

  const userMenuItems: any[] = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: '个人中心',
      onClick: () => navigate('/profile')
    },
    {
      key: 'settings',
      icon: <SettingOutlined />,
      label: '设置',
      onClick: () => navigate('/settings')
    },
    {
      type: 'divider' as const
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: '退出登录',
      onClick: handleLogout
    }
  ]

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider
        collapsible
        collapsed={collapsed}
        onCollapse={setCollapsed}
        theme="light"
      >
        <div style={{
          height: 64,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: collapsed ? 16 : 20,
          fontWeight: 'bold',
          color: '#1890ff'
        }}>
          {collapsed ? '教学' : '学生中心'}
        </div>
        <Menu
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          onClick={({ key }) => navigate(key)}
        />
      </Sider>
      <Layout>
        <Header style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '0 24px',
          background: '#fff',
          boxShadow: '0 1px 4px rgba(0,21,41,.08)'
        }}>
          <div style={{ fontSize: 18, fontWeight: 500 }}>
            智能化在线教学支持服务平台
          </div>
          <Space size="large">
            <Badge count={unreadCount}>
              <BellOutlined style={{ fontSize: 20, cursor: 'pointer' }} onClick={handleBellClick} />
            </Badge>
            <Dropdown menu={{ items: userMenuItems }}>
              <Space style={{ cursor: 'pointer' }}>
                <Avatar icon={<UserOutlined />} src={userInfo?.avatar} />
                <span>{userInfo?.realName || '用户'}</span>
              </Space>
            </Dropdown>
          </Space>
        </Header>
        <Content style={{ margin: '24px 16px', padding: 24, background: '#fff', minHeight: 280, borderRadius: 8 }}>
          {children}
        </Content>
      </Layout>
    </Layout>
  )
}
