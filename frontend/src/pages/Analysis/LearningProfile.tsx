import { useState, useEffect } from 'react'
import { 
  Card, Row, Col, Statistic, List, Typography, Spin, Empty, Space, Tag, Button, Modal, Form, Input, InputNumber
} from 'antd'
import { 
  BookOutlined, TrophyOutlined, ClockCircleOutlined, BarChartOutlined, EditOutlined
} from '@ant-design/icons'
import { analysisApi } from '../../api'

const { Title, Text } = Typography
const { TextArea } = Input

export default function LearningProfile() {
  const [loading, setLoading] = useState(true)
  const [profile, setProfile] = useState<any>(null)
  const [behaviors, setBehaviors] = useState<any[]>([])
  const [suggestions, setSuggestions] = useState<any[]>([])
  const [modalVisible, setModalVisible] = useState(false)
  const [form] = Form.useForm()

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      const [profileRes, behaviorsRes, suggestionsRes]: any[] = await Promise.all([
        analysisApi.getLearningProfile(),
        analysisApi.getLearningBehaviors(),
        analysisApi.getLearningSuggestions()
      ])
      if (profileRes.code === 200) {
        setProfile(profileRes.data)
        form.setFieldsValue(profileRes.data)
      }
      if (behaviorsRes.code === 200) {
        setBehaviors(behaviorsRes.data || [])
      }
      if (suggestionsRes.code === 200) {
        setSuggestions(suggestionsRes.data || [])
      }
    } catch (error) {
      console.error('Failed to load data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (values: any) => {
    try {
      const res: any = await analysisApi.updateLearningProfile(values)
      if (res.code === 200) {
        setModalVisible(false)
        loadData()
      }
    } catch (error) {
      console.error('Failed to update profile:', error)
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
        <Row justify="space-between" align="middle">
          <Col>
            <Title level={3} style={{ color: 'white', margin: 0 }}>
              <BarChartOutlined style={{ marginRight: '12px' }} />
              学习画像
            </Title>
            <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: '14px' }}>
              了解你的学习情况，掌握学习动态
            </Text>
          </Col>
          <Col>
            <Button 
              type="primary" 
              icon={<EditOutlined />}
              onClick={() => setModalVisible(true)}
              style={{ 
                background: 'rgba(255,255,255,0.2)', 
                border: 'none',
                borderRadius: '8px',
                fontWeight: 500
              }}
            >
              编辑画像
            </Button>
          </Col>
        </Row>
      </div>

      <Spin spinning={loading}>
        {profile ? (
          <>
            <Row gutter={[16, 16]} style={{ marginBottom: '16px' }}>
              <Col xs={24} sm={12} lg={6}>
                <Card style={{ borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', border: 'none' }}>
                  <Statistic
                    title={<span style={{ color: '#8c8c8c' }}><ClockCircleOutlined style={{ marginRight: '8px' }} />总学习时长</span>}
                    value={profile.totalStudyHours || 0}
                    precision={1}
                    suffix="小时"
                    valueStyle={{ color: '#1890ff', fontWeight: 600 }}
                  />
                </Card>
              </Col>
              <Col xs={24} sm={12} lg={6}>
                <Card style={{ borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', border: 'none' }}>
                  <Statistic
                    title={<span style={{ color: '#8c8c8c' }}><BookOutlined style={{ marginRight: '8px' }} />学习课程</span>}
                    value={profile.totalCourses || 0}
                    valueStyle={{ color: '#52c41a', fontWeight: 600 }}
                  />
                </Card>
              </Col>
              <Col xs={24} sm={12} lg={6}>
                <Card style={{ borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', border: 'none' }}>
                  <Statistic
                    title={<span style={{ color: '#8c8c8c' }}><TrophyOutlined style={{ marginRight: '8px' }} />完成课程</span>}
                    value={profile.completedCourses || 0}
                    valueStyle={{ color: '#faad14', fontWeight: 600 }}
                  />
                </Card>
              </Col>
              <Col xs={24} sm={12} lg={6}>
                <Card style={{ borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', border: 'none' }}>
                  <Statistic
                    title={<span style={{ color: '#8c8c8c' }}><BarChartOutlined style={{ marginRight: '8px' }} />平均成绩</span>}
                    value={profile.avgScore || 0}
                    precision={1}
                    valueStyle={{ color: '#722ed1', fontWeight: 600 }}
                  />
                </Card>
              </Col>
            </Row>

            <Row gutter={[16, 16]}>
              <Col xs={24} lg={8}>
                <Card 
                  title={<span><BookOutlined style={{ marginRight: '8px' }} />优势领域</span>}
                  style={{ borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', border: 'none' }}
                >
                  {profile.strengths ? (
                    <Text>{profile.strengths}</Text>
                  ) : (
                    <Empty description="暂无数据" image={Empty.PRESENTED_IMAGE_SIMPLE} />
                  )}
                </Card>
              </Col>
              <Col xs={24} lg={8}>
                <Card 
                  title={<span><BarChartOutlined style={{ marginRight: '8px' }} />待提升</span>}
                  style={{ borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', border: 'none' }}
                >
                  {profile.weaknesses ? (
                    <Text>{profile.weaknesses}</Text>
                  ) : (
                    <Empty description="暂无数据" image={Empty.PRESENTED_IMAGE_SIMPLE} />
                  )}
                </Card>
              </Col>
              <Col xs={24} lg={8}>
                <Card 
                  title={<span><TrophyOutlined style={{ marginRight: '8px' }} />学习建议</span>}
                  style={{ borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', border: 'none' }}
                >
                  {profile.suggestions ? (
                    <Text>{profile.suggestions}</Text>
                  ) : (
                    <Empty description="暂无数据" image={Empty.PRESENTED_IMAGE_SIMPLE} />
                  )}
                </Card>
              </Col>
            </Row>

            <Row gutter={[16, 16]} style={{ marginTop: '16px' }}>
              <Col xs={24} lg={12}>
                <Card 
                  title={<span><ClockCircleOutlined style={{ marginRight: '8px' }} />学习行为</span>}
                  style={{ borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', border: 'none' }}
                >
                  {behaviors.length > 0 ? (
                    <List
                      dataSource={behaviors}
                      renderItem={(item) => (
                        <List.Item>
                          <Space>
                            <Text strong>{item.behaviorType}</Text>
                            <Text type="secondary">时长: {item.duration || 0}分钟</Text>
                          </Space>
                        </List.Item>
                      )}
                    />
                  ) : (
                    <Empty description="暂无学习行为记录" />
                  )}
                </Card>
              </Col>
              <Col xs={24} lg={12}>
                <Card 
                  title={<span><TrophyOutlined style={{ marginRight: '8px' }} />学习建议</span>}
                  style={{ borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', border: 'none' }}
                >
                  {suggestions.length > 0 ? (
                    <List
                      dataSource={suggestions}
                      renderItem={(item, index) => (
                        <List.Item>
                          <Tag color="blue">建议 {index + 1}</Tag>
                          <Text>{typeof item === 'string' ? item : item.content || item.text || '暂无'}</Text>
                        </List.Item>
                      )}
                    />
                  ) : (
                    <Empty description="暂无学习建议" />
                  )}
                </Card>
              </Col>
            </Row>
          </>
        ) : (
          <Card style={{ borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', border: 'none' }}>
            <Empty description="暂无学习数据" />
          </Card>
        )}
      </Spin>

      <Modal
        title="编辑学习画像"
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item name="totalStudyHours" label="总学习时长（小时）">
            <InputNumber style={{ width: '100%' }} min={0} />
          </Form.Item>
          <Form.Item name="totalCourses" label="学习课程数">
            <InputNumber style={{ width: '100%' }} min={0} />
          </Form.Item>
          <Form.Item name="completedCourses" label="完成课程数">
            <InputNumber style={{ width: '100%' }} min={0} />
          </Form.Item>
          <Form.Item name="avgScore" label="平均成绩">
            <InputNumber style={{ width: '100%' }} min={0} max={100} />
          </Form.Item>
          <Form.Item name="strengths" label="优势领域">
            <TextArea rows={3} placeholder="描述你的学习优势" />
          </Form.Item>
          <Form.Item name="weaknesses" label="待提升">
            <TextArea rows={3} placeholder="描述需要提升的方面" />
          </Form.Item>
          <Form.Item name="suggestions" label="学习建议">
            <TextArea rows={3} placeholder="给自己一些学习建议" />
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
