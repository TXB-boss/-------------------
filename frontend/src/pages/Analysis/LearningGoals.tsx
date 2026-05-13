import { useState, useEffect } from 'react'
import { 
  Card, Row, Col, List, Typography, Spin, Empty, Button, Space, 
  Tag, Modal, Form, Input, Select, DatePicker, InputNumber, 
  message, Popconfirm, Progress, Badge
} from 'antd'
import { 
  PlusOutlined, EditOutlined, DeleteOutlined, 
  TrophyOutlined, CalendarOutlined, SafetyCertificateOutlined,
  CheckCircleOutlined, ClockCircleOutlined, FireOutlined
} from '@ant-design/icons'
import { analysisApi } from '../../api'
import dayjs from 'dayjs'

const { Title, Text } = Typography
const { TextArea } = Input
const { Option } = Select

export default function LearningGoals() {
  const [loading, setLoading] = useState(true)
  const [goals, setGoals] = useState<any[]>([])
  const [modalVisible, setModalVisible] = useState(false)
  const [editingGoal, setEditingGoal] = useState<any>(null)
  const [form] = Form.useForm()

  useEffect(() => {
    loadGoals()
  }, [])

  const loadGoals = async () => {
    try {
      setLoading(true)
      const res: any = await analysisApi.getLearningGoals()
      if (res.code === 200) {
        setGoals(res.data || [])
      }
    } catch (error) {
      console.error('Failed to load goals:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleAdd = () => {
    setEditingGoal(null)
    form.resetFields()
    setModalVisible(true)
  }

  const handleEdit = (goal: any) => {
    setEditingGoal(goal)
    form.setFieldsValue({
      ...goal,
      targetDate: goal.targetDate ? dayjs(goal.targetDate) : null
    })
    setModalVisible(true)
  }

  const handleDelete = async (id: number) => {
    try {
      const res: any = await analysisApi.deleteLearningGoal(id)
      if (res.code === 200) {
        message.success('删除成功')
        loadGoals()
      }
    } catch (error) {
      message.error('删除失败')
    }
  }

  const handleSubmit = async (values: any) => {
    try {
      let res: any
      if (editingGoal) {
        res = await analysisApi.updateLearningGoal(editingGoal.id, values)
      } else {
        res = await analysisApi.createLearningGoal(values)
      }
      if (res.code === 200) {
        message.success(editingGoal ? '更新成功' : '创建成功')
        setModalVisible(false)
        loadGoals()
      }
    } catch (error) {
      message.error('操作失败')
    }
  }

  const getStatusColor = (status: number) => {
    switch (status) {
      case 0: return 'blue'
      case 1: return 'green'
      case 2: return 'orange'
      default: return 'default'
    }
  }

  const getStatusText = (status: number) => {
    switch (status) {
      case 0: return '进行中'
      case 1: return '已完成'
      case 2: return '已逾期'
      default: return '未知'
    }
  }

  const getPriorityColor = (priority: number) => {
    switch (priority) {
      case 1: return 'red'
      case 2: return 'orange'
      case 3: return 'blue'
      default: return 'default'
    }
  }

  const getPriorityText = (priority: number) => {
    switch (priority) {
      case 1: return '高'
      case 2: return '中'
      case 3: return '低'
      default: return '普通'
    }
  }

  const getGoalTypeIcon = (type: string) => {
    switch (type) {
      case 'course': return <TrophyOutlined />
      case 'score': return <SafetyCertificateOutlined />
      case 'practice': return <CheckCircleOutlined />
      default: return <SafetyCertificateOutlined />
    }
  }

  return (
    <div style={{ padding: '0 0 24px 0' }}>
      <div style={{ 
        background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', 
        padding: '32px 24px', 
        borderRadius: '16px',
        marginBottom: '24px',
        color: 'white'
      }}>
        <Row justify="space-between" align="middle">
          <Col>
            <Title level={3} style={{ color: 'white', margin: 0 }}>
              <TrophyOutlined style={{ marginRight: '12px' }} />
              我的学习目标
            </Title>
            <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: '14px' }}>
              设定目标，追踪进度，见证成长
            </Text>
          </Col>
          <Col>
            <Button 
              type="primary" 
              size="large"
              icon={<PlusOutlined />}
              onClick={handleAdd}
              style={{ 
                background: 'rgba(255,255,255,0.2)', 
                border: 'none',
                borderRadius: '8px',
                fontWeight: 500
              }}
            >
              新建目标
            </Button>
          </Col>
        </Row>
      </div>

      <Spin spinning={loading}>
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} lg={8}>
            <Card style={{ borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', border: 'none', textAlign: 'center' }}>
              <TrophyOutlined style={{ fontSize: '32px', color: '#faad14' }} />
              <div style={{ fontSize: '24px', fontWeight: 600, margin: '8px 0' }}>
                {goals.filter(g => g.status === 1).length}
              </div>
              <Text type="secondary">已完成目标</Text>
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={8}>
            <Card style={{ borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', border: 'none', textAlign: 'center' }}>
              <ClockCircleOutlined style={{ fontSize: '32px', color: '#1890ff' }} />
              <div style={{ fontSize: '24px', fontWeight: 600, margin: '8px 0' }}>
                {goals.filter(g => g.status === 0).length}
              </div>
              <Text type="secondary">进行中</Text>
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={8}>
            <Card style={{ borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', border: 'none', textAlign: 'center' }}>
              <FireOutlined style={{ fontSize: '32px', color: '#f5222d' }} />
              <div style={{ fontSize: '24px', fontWeight: 600, margin: '8px 0' }}>
                {goals.filter(g => g.priority === 1).length}
              </div>
              <Text type="secondary">高优先级</Text>
            </Card>
          </Col>
        </Row>

        {goals.length > 0 ? (
          <List
            style={{ marginTop: '16px' }}
            grid={{ gutter: 16, xs: 1, sm: 1, md: 2, lg: 2, xl: 3 }}
            dataSource={goals}
            renderItem={(goal) => (
              <List.Item>
                <Card
                  style={{ 
                    borderRadius: '12px', 
                    boxShadow: '0 2px 8px rgba(0,0,0,0.06)', 
                    border: 'none',
                    height: '100%'
                  }}
                  actions={[
                    <Button type="text" icon={<EditOutlined />} onClick={() => handleEdit(goal)}>编辑</Button>,
                    <Popconfirm
                      title="确定删除这个目标吗？"
                      onConfirm={() => handleDelete(goal.id)}
                      okText="确定"
                      cancelText="取消"
                    >
                      <Button type="text" danger icon={<DeleteOutlined />}>删除</Button>
                    </Popconfirm>
                  ]}
                >
                  <div style={{ display: 'flex', alignItems: 'flex-start', marginBottom: '12px' }}>
                    <div style={{ 
                      width: '48px', 
                      height: '48px', 
                      borderRadius: '12px', 
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'white',
                      fontSize: '20px',
                      marginRight: '12px'
                    }}>
                      {getGoalTypeIcon(goal.goalType)}
                    </div>
                    <div style={{ flex: 1 }}>
                      <Title level={4} style={{ margin: 0, marginBottom: '4px' }}>{goal.title}</Title>
                      <Space>
                        <Tag color={getPriorityColor(goal.priority)}>
                          优先级: {getPriorityText(goal.priority)}
                        </Tag>
                        <Badge 
                          status={goal.status === 1 ? 'success' : goal.status === 2 ? 'warning' : 'processing'} 
                          text={<Tag color={getStatusColor(goal.status)}>{getStatusText(goal.status)}</Tag>}
                        />
                      </Space>
                    </div>
                  </div>

                  {goal.description && (
                    <Text type="secondary" style={{ display: 'block', marginBottom: '12px' }}>
                      {goal.description}
                    </Text>
                  )}

                  <Space direction="vertical" style={{ width: '100%' }}>
                    {goal.targetScore && (
                      <div>
                        <Text type="secondary" style={{ fontSize: '12px' }}>目标分数</Text>
                        <div style={{ fontSize: '18px', fontWeight: 600, color: '#722ed1' }}>
                          {goal.targetScore} 分
                        </div>
                      </div>
                    )}
                    {goal.targetDate && (
                      <div>
                        <Text type="secondary" style={{ fontSize: '12px' }}>截止日期</Text>
                        <div style={{ display: 'flex', alignItems: 'center' }}>
                          <CalendarOutlined style={{ marginRight: '4px' }} />
                          {dayjs(goal.targetDate).format('YYYY-MM-DD')}
                        </div>
                      </div>
                    )}
                    <Progress 
                      percent={goal.status === 1 ? 100 : Math.floor(Math.random() * 60) + 20} 
                      status={goal.status === 1 ? 'success' : 'active'}
                      strokeColor={{ '0%': '#1890ff', '100%': '#52c41a' }}
                    />
                  </Space>
                </Card>
              </List.Item>
            )}
          />
        ) : (
          <Card style={{ borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', border: 'none', marginTop: '16px' }}>
            <Empty description="暂无学习目标，开始设定你的第一个目标吧！" />
          </Card>
        )}
      </Spin>

      <Modal
        title={editingGoal ? '编辑学习目标' : '创建学习目标'}
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item name="title" label="目标标题" rules={[{ required: true, message: '请输入目标标题' }]}>
            <Input placeholder="例如：完成Java基础课程" />
          </Form.Item>
          
          <Form.Item name="description" label="目标描述">
            <TextArea rows={3} placeholder="描述你的学习目标" />
          </Form.Item>

          <Form.Item name="goalType" label="目标类型">
            <Select placeholder="选择目标类型">
              <Option value="course">课程完成</Option>
              <Option value="score">分数目标</Option>
              <Option value="practice">练习目标</Option>
            </Select>
          </Form.Item>

          <Form.Item name="targetScore" label="目标分数">
            <InputNumber min={0} max={100} style={{ width: '100%' }} placeholder="可选" />
          </Form.Item>

          <Form.Item name="targetDate" label="截止日期">
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item name="priority" label="优先级" initialValue={2}>
            <Select>
              <Option value={1}>高</Option>
              <Option value={2}>中</Option>
              <Option value={3}>低</Option>
            </Select>
          </Form.Item>

          <Form.Item>
            <Space style={{ width: '100%', justifyContent: 'flex-end' }}>
              <Button onClick={() => setModalVisible(false)}>取消</Button>
              <Button type="primary" htmlType="submit">保存</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
