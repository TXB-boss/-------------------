import { useState, useEffect } from 'react'
import { 
  Card, Row, Col, Typography, Spin, Button, Space, 
  message, Form, Select, Radio, InputNumber, Switch
} from 'antd'
import { 
  ClockCircleOutlined, UserOutlined, BookOutlined, 
  ThunderboltOutlined, SaveOutlined
} from '@ant-design/icons'
import { analysisApi } from '../../api'

const { Title, Text } = Typography
const { Option } = Select

export default function LearningHabits() {
  const [loading, setLoading] = useState(true)
  const [habit, setHabit] = useState<any>(null)
  const [form] = Form.useForm()

  useEffect(() => {
    loadHabit()
  }, [])

  const loadHabit = async () => {
    try {
      setLoading(true)
      const res: any = await analysisApi.getLearningHabit()
      if (res.code === 200) {
        const data = res.data
        setHabit(data)
        if (data) {
          form.setFieldsValue(data)
        }
      }
    } catch (error) {
      console.error('Failed to load habit:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (values: any) => {
    try {
      const res: any = await analysisApi.saveLearningHabit(values)
      if (res.code === 200) {
        message.success('保存成功')
        loadHabit()
      }
    } catch (error) {
      message.error('保存失败')
    }
  }

  const getTimePreferenceText = (time: string) => {
    switch (time) {
      case 'morning': return '早晨 (6:00-12:00)'
      case 'afternoon': return '下午 (12:00-18:00)'
      case 'evening': return '晚上 (18:00-24:00)'
      default: return '未设置'
    }
  }

  const getStudyStyleText = (style: string) => {
    switch (style) {
      case 'practice': return '实践型'
      case 'reading': return '阅读型'
      case 'mixed': return '混合型'
      default: return '未设置'
    }
  }

  const getScheduleText = (schedule: string) => {
    switch (schedule) {
      case 'regular': return '有计划'
      case 'irregular': return '灵活'
      case 'none': return '无计划'
      default: return '未设置'
    }
  }

  const getContentTypeText = (type: string) => {
    switch (type) {
      case 'video': return '视频'
      case 'article': return '文章'
      case 'mixed': return '混合'
      default: return '未设置'
    }
  }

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
          <UserOutlined style={{ marginRight: '12px' }} />
          学习习惯设置
        </Title>
        <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: '14px' }}>
          了解你的学习偏好，获得更精准的学习推荐
        </Text>
      </div>

      <Spin spinning={loading}>
        <Row gutter={[16, 16]}>
          <Col xs={24} lg={10}>
            <Card 
              title={<span><ClockCircleOutlined style={{ marginRight: '8px' }} />当前学习习惯</span>}
              style={{ borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', border: 'none' }}
            >
              {habit ? (
                <Space direction="vertical" style={{ width: '100%' }} size="large">
                  <div>
                    <Text type="secondary" style={{ fontSize: '12px' }}>学习时间偏好</Text>
                    <div style={{ fontSize: '18px', fontWeight: 600, marginTop: '4px' }}>
                      {getTimePreferenceText(habit.studyTimePreference)}
                    </div>
                  </div>
                  
                  <div>
                    <Text type="secondary" style={{ fontSize: '12px' }}>学习风格</Text>
                    <div style={{ fontSize: '18px', fontWeight: 600, marginTop: '4px' }}>
                      {getStudyStyleText(habit.studyStyle)}
                    </div>
                  </div>

                  <div>
                    <Text type="secondary" style={{ fontSize: '12px' }}>每日学习时长</Text>
                    <div style={{ fontSize: '18px', fontWeight: 600, marginTop: '4px' }}>
                      {habit.dailyStudyDuration || 0} 分钟
                    </div>
                  </div>

                  <div>
                    <Text type="secondary" style={{ fontSize: '12px' }}>学习计划类型</Text>
                    <div style={{ fontSize: '18px', fontWeight: 600, marginTop: '4px' }}>
                      {getScheduleText(habit.studyScheduleType)}
                    </div>
                  </div>

                  <div>
                    <Text type="secondary" style={{ fontSize: '12px' }}>碎片化学习</Text>
                    <div style={{ fontSize: '18px', fontWeight: 600, marginTop: '4px' }}>
                      {habit.isFragmented ? '是' : '否'}
                    </div>
                  </div>

                  <div>
                    <Text type="secondary" style={{ fontSize: '12px' }}>偏好内容类型</Text>
                    <div style={{ fontSize: '18px', fontWeight: 600, marginTop: '4px' }}>
                      {getContentTypeText(habit.preferredContentType)}
                    </div>
                  </div>
                </Space>
              ) : (
                <div style={{ textAlign: 'center', padding: '40px 0' }}>
                  <UserOutlined style={{ fontSize: '48px', color: '#d9d9d9' }} />
                  <div style={{ marginTop: '12px', color: '#8c8c8c' }}>
                    还没有设置学习习惯
                  </div>
                </div>
              )}
            </Card>
          </Col>

          <Col xs={24} lg={14}>
            <Card 
              title={<span><SaveOutlined style={{ marginRight: '8px' }} />设置学习习惯</span>}
              style={{ borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', border: 'none' }}
            >
              <Form form={form} layout="vertical" onFinish={handleSubmit}>
                <Form.Item name="studyTimePreference" label="学习时间偏好">
                  <Select placeholder="选择你最喜欢的学习时间段">
                    <Option value="morning">🌅 早晨 (6:00-12:00)</Option>
                    <Option value="afternoon">☀️ 下午 (12:00-18:00)</Option>
                    <Option value="evening">🌙 晚上 (18:00-24:00)</Option>
                  </Select>
                </Form.Item>

                <Form.Item name="studyStyle" label="学习风格">
                  <Radio.Group>
                    <Radio.Button value="reading">📚 阅读型</Radio.Button>
                    <Radio.Button value="practice">💻 实践型</Radio.Button>
                    <Radio.Button value="mixed">🔄 混合型</Radio.Button>
                  </Radio.Group>
                </Form.Item>

                <Form.Item name="dailyStudyDuration" label="每日学习时长（分钟）">
                  <InputNumber min={0} max={480} style={{ width: '100%' }} placeholder="请输入" />
                </Form.Item>

                <Form.Item name="studyScheduleType" label="学习计划类型">
                  <Select placeholder="选择你的学习计划方式">
                    <Option value="regular">📅 有计划</Option>
                    <Option value="irregular">🔄 灵活</Option>
                    <Option value="none">❌ 无计划</Option>
                  </Select>
                </Form.Item>

                <Form.Item name="isFragmented" label="碎片化学习" valuePropName="checked">
                  <Switch checkedChildren="是" unCheckedChildren="否" />
                </Form.Item>

                <Form.Item name="preferredContentType" label="偏好内容类型">
                  <Select placeholder="选择你喜欢的学习内容类型">
                    <Option value="video">🎬 视频</Option>
                    <Option value="article">📖 文章</Option>
                    <Option value="mixed">📚 混合</Option>
                  </Select>
                </Form.Item>

                <Form.Item>
                  <Button type="primary" htmlType="submit" size="large" style={{ width: '100%', borderRadius: '8px' }}>
                    <SaveOutlined /> 保存设置
                  </Button>
                </Form.Item>
              </Form>
            </Card>
          </Col>
        </Row>
      </Spin>
    </div>
  )
}
