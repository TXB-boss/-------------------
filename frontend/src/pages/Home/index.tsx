import { Row, Col, Card, List, Statistic, Progress, Typography, Tag, Button, Space, Spin, Avatar, Empty } from 'antd'
import {
  BookOutlined,
  ClockCircleOutlined,
  TrophyOutlined,
  FileTextOutlined,
  BellOutlined,
  CalendarOutlined,
  UserOutlined,
  ReloadOutlined
} from '@ant-design/icons'
import { useSelector } from 'react-redux'
import { RootState } from '../../store'
import { homeApi } from '../../api'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { AppDispatch } from '../../store'
import { fetchUnreadCount } from '../../store/slices/notificationSlice'

const { Title, Text } = Typography

interface Announcement {
  id: number
  title: string
  time: string
  type: string
  isTop: boolean
}

interface Todo {
  id: number
  title: string
  deadline: string
  course: string
  status: string
  type: string
}

interface CourseProgress {
  courseName: string
  progress: number
  status: string
}

interface Statistics {
  todayStudyHours: number
  completedCourses: number
  completedHomeworks: number
  badges: number
  courseProgress: CourseProgress[]
}

export default function Home() {
  const userInfo = useSelector((state: RootState) => state.user.userInfo)
  const navigate = useNavigate()
  const dispatch = useDispatch<AppDispatch>()
  const [announcements, setAnnouncements] = useState<Announcement[]>([])
  const [todos, setTodos] = useState<Todo[]>([])
  const [statistics, setStatistics] = useState<Statistics | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchData()
    // 每30秒刷新一次数据
    const interval = setInterval(fetchData, 30000)
    
    // 页面获得焦点时刷新数据
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        fetchData()
      }
    }
    document.addEventListener('visibilitychange', handleVisibilityChange)
    
    return () => {
      clearInterval(interval)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [])

  const fetchData = async () => {
    try {
      setLoading(true)
      const [announcementsRes, todosRes, statisticsRes] = await Promise.all([
        homeApi.getAnnouncements(),
        homeApi.getTodos(),
        homeApi.getStatistics()
      ])
      
      setAnnouncements(announcementsRes.data || [])
      setTodos(todosRes.data || [])
      setStatistics(statisticsRes.data || null)
      dispatch(fetchUnreadCount())
    } catch (error) {
      console.error('获取首页数据失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleTodoClick = (todo: Todo) => {
    if (todo.type === 'homework') {
      navigate(`/homework`)
    } else if (todo.type === 'exam') {
      navigate(`/exams`)
    }
  }

  const handleViewAllTodos = () => {
    navigate('/homework')
  }

  const handleViewAllAnnouncements = () => {
    navigate('/interaction/messages')
  }

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
        <Spin size="large" />
      </div>
    )
  }

  // 将待办事项分类显示
  const pendingTodos = todos.filter(todo => todo.status === 'pending')
  const completedTodos = todos.filter(todo => todo.status === 'completed')
  const overdueTodos = todos.filter(todo => todo.status === 'overdue')

  return (
    <div>
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={24} md={24} lg={18} xl={18}>
          <Card 
            title="欢迎回来" 
            extra={
              <Space>
                <Tag color="blue">{userInfo?.studentNo}</Tag>
                <Button 
                  icon={<ReloadOutlined />} 
                  size="small" 
                  onClick={fetchData}
                  loading={loading}
                >
                  刷新
                </Button>
              </Space>
            }
          >
            <Space style={{ marginBottom: 24 }}>
              <Avatar size={64} icon={<UserOutlined />} src={userInfo?.avatar} />
              <Title level={4} style={{ margin: 0 }}>
                你好，{userInfo?.realName || '同学'}！今天也要加油学习哦~
              </Title>
            </Space>
            <Row gutter={16}>
              <Col span={6}>
                <Statistic
                  title="今日学习时长"
                  value={statistics?.todayStudyHours || 0}
                  precision={1}
                  suffix="小时"
                  prefix={<ClockCircleOutlined />}
                />
              </Col>
              <Col span={6}>
                <Statistic
                  title="已完成课程"
                  value={statistics?.completedCourses || 0}
                  suffix="门"
                  prefix={<BookOutlined />}
                />
              </Col>
              <Col span={6}>
                <Statistic
                  title="完成作业"
                  value={statistics?.completedHomeworks || 0}
                  suffix="份"
                  prefix={<FileTextOutlined />}
                />
              </Col>
              <Col span={6}>
                <Statistic
                  title="获得勋章"
                  value={statistics?.badges || 0}
                  suffix="枚"
                  prefix={<TrophyOutlined />}
                />
              </Col>
            </Row>
          </Card>

          <Card
            title={
              <Space>
                <BellOutlined />
                系统公告
              </Space>
            }
            style={{ marginTop: 16 }}
            extra={<Button type="link" onClick={handleViewAllAnnouncements}>查看全部</Button>}
          >
            <List
              dataSource={announcements}
              renderItem={(item) => (
                <List.Item key={item.id} style={{ cursor: 'pointer' }} onClick={() => handleViewAllAnnouncements}>
                  <List.Item.Meta
                    title={
                      <Space>
                        {item.isTop && <Tag color="red">置顶</Tag>}
                        <Text strong style={{ cursor: 'pointer' }}>{item.title}</Text>
                      </Space>
                    }
                    description={
                      <Space>
                        <Tag color={item.type === '系统通知' ? 'blue' : 'green'}>{item.type}</Tag>
                        <Text type="secondary">{item.time}</Text>
                      </Space>
                    }
                  />
                </List.Item>
              )}
            />
          </Card>
        </Col>

        <Col xs={24} sm={24} md={24} lg={6} xl={6}>
          <Card
            title={
              <Space>
                <CalendarOutlined />
                待办事项
              </Space>
            }
            extra={<Button type="link" onClick={handleViewAllTodos}>全部</Button>}
          >
            {/* 逾期任务 */}
            {overdueTodos.length > 0 && (
              <div style={{ marginBottom: 16 }}>
                <Text type="danger" strong>已逾期 ({overdueTodos.length})</Text>
                <List
                  size="small"
                  dataSource={overdueTodos}
                  renderItem={(item) => (
                    <List.Item 
                      key={item.id} 
                      style={{ cursor: 'pointer', backgroundColor: '#fff2f0', borderRadius: 4, padding: 8, marginBottom: 4 }} 
                      onClick={() => handleTodoClick(item)}
                    >
                      <div style={{ width: '100%' }}>
                        <div style={{ marginBottom: 4 }}>
                          <Text delete type="danger">{item.title}</Text>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Text type="secondary" style={{ fontSize: 12 }}>
                            {item.course}
                          </Text>
                          <Tag color="red">已逾期</Tag>
                        </div>
                      </div>
                    </List.Item>
                  )}
                />
              </div>
            )}

            {/* 待完成任务 */}
            {pendingTodos.length > 0 && (
              <div style={{ marginBottom: 16 }}>
                <Text type="secondary" strong>待完成 ({pendingTodos.length})</Text>
                <List
                  size="small"
                  dataSource={pendingTodos}
                  renderItem={(item) => (
                    <List.Item 
                      key={item.id} 
                      style={{ cursor: 'pointer', backgroundColor: '#fff7e6', borderRadius: 4, padding: 8, marginBottom: 4 }} 
                      onClick={() => handleTodoClick(item)}
                    >
                      <div style={{ width: '100%' }}>
                        <div style={{ marginBottom: 4 }}>
                          <Text strong>{item.title}</Text>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Text type="secondary" style={{ fontSize: 12 }}>
                            {item.course}
                          </Text>
                          <Tag color="orange">待完成</Tag>
                        </div>
                        <Text type="secondary" style={{ fontSize: 12 }}>
                          截止: {item.deadline}
                        </Text>
                      </div>
                    </List.Item>
                  )}
                />
              </div>
            )}

            {/* 已完成任务 */}
            {completedTodos.length > 0 && (
              <div>
                <Text type="success" strong>已完成 ({completedTodos.length})</Text>
                <List
                  size="small"
                  dataSource={completedTodos}
                  renderItem={(item) => (
                    <List.Item 
                      key={item.id} 
                      style={{ cursor: 'pointer', backgroundColor: '#f6ffed', borderRadius: 4, padding: 8, marginBottom: 4 }} 
                      onClick={() => handleTodoClick(item)}
                    >
                      <div style={{ width: '100%' }}>
                        <div style={{ marginBottom: 4 }}>
                          <Text type="secondary" delete={false}>{item.title}</Text>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Text type="secondary" style={{ fontSize: 12 }}>
                            {item.course}
                          </Text>
                          <Tag color="green">已完成</Tag>
                        </div>
                      </div>
                    </List.Item>
                  )}
                />
              </div>
            )}

            {/* 没有待办事项 */}
            {todos.length === 0 && (
              <Empty description="暂无待办事项" image={Empty.PRESENTED_IMAGE_SIMPLE} />
            )}
          </Card>

          <Card title="学习进度" style={{ marginTop: 16 }}>
            {statistics?.courseProgress?.map((course, index) => (
              <div key={index} style={{ marginBottom: index < statistics.courseProgress.length - 1 ? 16 : 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <Text>{course.courseName}</Text>
                  <Text>{course.progress}%</Text>
                </div>
                <Progress 
                  percent={course.progress} 
                  status={course.status as 'active' | 'success' | 'exception' | 'normal'} 
                />
              </div>
            ))}
          </Card>
        </Col>
      </Row>
    </div>
  )
}
