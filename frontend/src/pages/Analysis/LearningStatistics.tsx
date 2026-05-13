import { useState, useEffect } from 'react'
import { Card, Row, Col, Statistic, Progress, Timeline, List, Typography, Spin, Empty, Button, Space, Tag, Divider, Avatar, Tooltip } from 'antd'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts'
import { 
  BarChartOutlined, ClockCircleOutlined, RiseOutlined, FireOutlined, 
  TrophyOutlined, CalendarOutlined, SafetyCertificateOutlined, CheckCircleOutlined,
  BookOutlined, ArrowUpOutlined, ArrowDownOutlined
} from '@ant-design/icons'
import { analysisApi } from '../../api'

const { Title, Text } = Typography

const COLORS = ['#1890ff', '#52c41a', '#faad14', '#f5222d', '#722ed1', '#eb2f96']

export default function LearningStatistics() {
  const [loading, setLoading] = useState(true)
  const [statistics, setStatistics] = useState<any>(null)
  const [behaviors, setBehaviors] = useState<any[]>([])

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      const [statsRes, behaviorsRes]: any[] = await Promise.all([
        analysisApi.getLearningStatistics(),
        analysisApi.getLearningBehaviors()
      ])
      if (statsRes.code === 200) {
        setStatistics(statsRes.data)
      }
      if (behaviorsRes.code === 200) {
        setBehaviors(behaviorsRes.data || [])
      }
    } catch (error) {
      console.error('Failed to load data:', error)
    } finally {
      setLoading(false)
    }
  }

  const weeklyData = [
    { day: '周一', hours: 2.5, count: 8 },
    { day: '周二', hours: 3.2, count: 10 },
    { day: '周三', hours: 1.8, count: 5 },
    { day: '周四', hours: 4.0, count: 12 },
    { day: '周五', hours: 2.8, count: 9 },
    { day: '周六', hours: 5.5, count: 15 },
    { day: '周日', hours: 3.0, count: 8 },
  ]

  const behaviorData = [
    { name: '视频学习', value: 45, color: '#1890ff' },
    { name: '练习测试', value: 25, color: '#52c41a' },
    { name: '记笔记', value: 15, color: '#faad14' },
    { name: '论坛互动', value: 10, color: '#722ed1' },
    { name: '其他', value: 5, color: '#eb2f96' },
  ]

  const recentActivities = [
    { time: '今天 14:30', action: '完成了 Java 基础第三章学习', type: 'success' },
    { time: '今天 10:15', action: '提交了作业 1', type: 'info' },
    { time: '昨天 20:00', action: '观看了 2 个视频', type: 'info' },
    { time: '昨天 15:30', action: '通过了单元测试', type: 'success' },
    { time: '3天前', action: '开始学习新课程', type: 'warning' },
  ]

  return (
    <div style={{ padding: '0 0 24px 0' }}>
      <div style={{ 
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', 
        padding: '32px 24px', 
        borderRadius: '16px',
        marginBottom: '24px',
        color: 'white'
      }}>
        <Title level={3} style={{ color: 'white', margin: 0 }}>
          <BarChartOutlined style={{ marginRight: '12px' }} />
          学习数据大盘
        </Title>
        <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: '14px' }}>
          全方位追踪你的学习轨迹，洞察学习规律
        </Text>
      </div>

      <Spin spinning={loading}>
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} lg={6}>
            <Card style={{ borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', border: 'none' }}>
              <Statistic
                title={
                  <span style={{ color: '#8c8c8c' }}>
                    <ClockCircleOutlined style={{ marginRight: '8px' }} />
                    总学习时长
                  </span>
                }
                value={statistics?.totalStudyHours || 0}
                precision={1}
                suffix="小时"
                valueStyle={{ color: '#1890ff', fontWeight: 600 }}
              />
              <div style={{ marginTop: '8px', display: 'flex', alignItems: 'center', color: '#52c41a' }}>
                <ArrowUpOutlined />
                <Text type="secondary" style={{ fontSize: '12px', marginLeft: '4px' }}>较上周增长 12.5%</Text>
              </div>
            </Card>
          </Col>

          <Col xs={24} sm={12} lg={6}>
            <Card style={{ borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', border: 'none' }}>
              <Statistic
                title={
                  <span style={{ color: '#8c8c8c' }}>
                    <BookOutlined style={{ marginRight: '8px' }} />
                    学习课程
                  </span>
                }
                value={statistics?.totalCourses || 0}
                valueStyle={{ color: '#52c41a', fontWeight: 600 }}
              />
              <div style={{ marginTop: '8px' }}>
                <Text type="secondary" style={{ fontSize: '12px' }}>
                  已完成 {statistics?.completedCourses || 0} 门
                </Text>
              </div>
            </Card>
          </Col>

          <Col xs={24} sm={12} lg={6}>
            <Card style={{ borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', border: 'none' }}>
              <Statistic
                title={
                  <span style={{ color: '#8c8c8c' }}>
                    <FireOutlined style={{ marginRight: '8px' }} />
                    连续学习
                  </span>
                }
                value={statistics?.streak || 7}
                suffix="天"
                valueStyle={{ color: '#faad14', fontWeight: 600 }}
              />
              <div style={{ marginTop: '8px' }}>
                <Tag color="orange" style={{ margin: 0 }}>保持记录</Tag>
              </div>
            </Card>
          </Col>

          <Col xs={24} sm={12} lg={6}>
            <Card style={{ borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', border: 'none' }}>
              <Statistic
                title={
                  <span style={{ color: '#8c8c8c' }}>
                    <TrophyOutlined style={{ marginRight: '8px' }} />
                    平均成绩
                  </span>
                }
                value={statistics?.avgScore || 0}
                precision={1}
                valueStyle={{ color: '#722ed1', fontWeight: 600 }}
              />
              <div style={{ marginTop: '8px', display: 'flex', alignItems: 'center' }}>
                <Progress percent={Math.round((statistics?.avgScore || 0) * 100 / 100)} strokeColor="#722ed1" size="small" style={{ flex: 1 }} />
              </div>
            </Card>
          </Col>
        </Row>

        <Row gutter={[16, 16]} style={{ marginTop: '16px' }}>
          <Col xs={24} lg={16}>
            <Card 
              title={<span><CalendarOutlined style={{ marginRight: '8px' }} />本周学习趋势</span>}
              style={{ borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', border: 'none' }}
              extra={<Button type="link" size="small">查看详情</Button>}
            >
              <div style={{ height: '300px' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={weeklyData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="day" stroke="#8c8c8c" />
                    <YAxis stroke="#8c8c8c" />
                    <RechartsTooltip 
                      contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="hours" 
                      stroke="#1890ff" 
                      strokeWidth={3}
                      dot={{ fill: '#1890ff', r: 5 }}
                      activeDot={{ r: 7 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </Col>

          <Col xs={24} lg={8}>
            <Card 
              title={<span><SafetyCertificateOutlined style={{ marginRight: '8px' }} />学习行为分布</span>}
              style={{ borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', border: 'none' }}
            >
              <div style={{ height: '300px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={behaviorData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={90}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {behaviorData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <RechartsTooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', justifyContent: 'center' }}>
                {behaviorData.map((item, index) => (
                  <Tag key={index} color={item.color}>{item.name} {item.value}%</Tag>
                ))}
              </div>
            </Card>
          </Col>
        </Row>

        <Row gutter={[16, 16]} style={{ marginTop: '16px' }}>
          <Col xs={24} lg={12}>
            <Card 
              title={<span><CheckCircleOutlined style={{ marginRight: '8px' }} />最近活动</span>}
              style={{ borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', border: 'none' }}
            >
              <Timeline
                items={recentActivities.map((activity, index) => ({
                  color: activity.type === 'success' ? 'green' : activity.type === 'warning' ? 'orange' : 'blue',
                  children: (
                    <div>
                      <Text strong>{activity.action}</Text>
                      <div><Text type="secondary" style={{ fontSize: '12px' }}>{activity.time}</Text></div>
                    </div>
                  )
                }))}
              />
            </Card>
          </Col>

          <Col xs={24} lg={12}>
            <Card 
              title={<span><RiseOutlined style={{ marginRight: '8px' }} />学习行为记录</span>}
              style={{ borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', border: 'none' }}
            >
              {behaviors.length > 0 ? (
                <List
                  dataSource={behaviors}
                  renderItem={(item, index) => (
                    <List.Item>
                      <List.Item.Meta
                        avatar={
                          <Avatar 
                            style={{ backgroundColor: COLORS[index % COLORS.length] }}
                            icon={<BookOutlined />}
                          />
                        }
                        title={<Text strong>{item.behaviorType || '学习行为'}</Text>}
                        description={
                          <Space>
                            <Text type="secondary" style={{ fontSize: '12px' }}>
                              时长: {item.duration || 0}分钟
                            </Text>
                            {item.details && <Text type="secondary" style={{ fontSize: '12px' }}>- {item.details}</Text>}
                          </Space>
                        }
                      />
                    </List.Item>
                  )}
                />
              ) : (
                <Empty description="暂无学习行为记录" />
              )}
            </Card>
          </Col>
        </Row>
      </Spin>
    </div>
  )
}
