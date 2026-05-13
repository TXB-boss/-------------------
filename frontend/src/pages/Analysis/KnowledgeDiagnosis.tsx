import { useState, useEffect } from 'react'
import { 
  Card, Row, Col, Typography, Spin, Empty, Progress, List, Space, Tag
} from 'antd'
import { 
  ThunderboltOutlined, CheckCircleOutlined, BookOutlined
} from '@ant-design/icons'
import { analysisApi } from '../../api'

const { Title, Text } = Typography

export default function KnowledgeDiagnosis() {
  const [loading, setLoading] = useState(true)
  const [mastery, setMastery] = useState<any[]>([])

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      const res: any = await analysisApi.getKnowledgeMastery()
      if (res.code === 200) {
        setMastery(res.data || [])
      }
    } catch (error) {
      console.error('Failed to load knowledge mastery:', error)
    } finally {
      setLoading(false)
    }
  }

  const getMasteryLevel = (value: number) => {
    if (value >= 0.8) return { text: '精通', color: '#52c41a' }
    if (value >= 0.6) return { text: '掌握', color: '#1890ff' }
    if (value >= 0.4) return { text: '了解', color: '#faad14' }
    return { text: '薄弱', color: '#f5222d' }
  }

  const mockData = [
    { knowledgePoint: 'Java基础语法', mastery: 0.85 },
    { knowledgePoint: '面向对象编程', mastery: 0.72 },
    { knowledgePoint: '集合框架', mastery: 0.60 },
    { knowledgePoint: 'Spring框架', mastery: 0.45 },
    { knowledgePoint: '数据库设计', mastery: 0.38 },
    { knowledgePoint: '前端开发', mastery: 0.55 }
  ]

  const displayData = mastery.length > 0 ? mastery : mockData

  return (
    <div style={{ padding: '0 0 24px 0' }}>
      <div style={{ 
        background: 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)', 
        padding: '32px 24px', 
        borderRadius: '16px',
        marginBottom: '24px',
        color: 'white'
      }}>
        <Title level={3} style={{ color: 'white', margin: 0 }}>
          <ThunderboltOutlined style={{ marginRight: '12px' }} />
          知识点诊断
        </Title>
        <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: '14px' }}>
          了解你对各知识点的掌握情况，有针对性地学习
        </Text>
      </div>

      <Spin spinning={loading}>
        <Row gutter={[16, 16]} style={{ marginBottom: '16px' }}>
          <Col xs={24} sm={12} lg={8}>
            <Card style={{ borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', border: 'none', textAlign: 'center' }}>
              <ThunderboltOutlined style={{ fontSize: '32px', color: '#52c41a' }} />
              <div style={{ fontSize: '24px', fontWeight: 600, margin: '8px 0' }}>
                {displayData.filter(m => (m.mastery || m.value || 0) >= 0.8).length}
              </div>
              <Text type="secondary">精通知识点</Text>
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={8}>
            <Card style={{ borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', border: 'none', textAlign: 'center' }}>
              <CheckCircleOutlined style={{ fontSize: '32px', color: '#1890ff' }} />
              <div style={{ fontSize: '24px', fontWeight: 600, margin: '8px 0' }}>
                {displayData.filter(m => (m.mastery || m.value || 0) >= 0.6).length}
              </div>
              <Text type="secondary">已掌握</Text>
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={8}>
            <Card style={{ borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', border: 'none', textAlign: 'center' }}>
              <BookOutlined style={{ fontSize: '32px', color: '#f5222d' }} />
              <div style={{ fontSize: '24px', fontWeight: 600, margin: '8px 0' }}>
                {displayData.filter(m => (m.mastery || m.value || 0) < 0.6).length}
              </div>
              <Text type="secondary">需加强</Text>
            </Card>
          </Col>
        </Row>

        <List
          grid={{ gutter: 16, xs: 1, sm: 1, md: 2, lg: 2, xl: 2 }}
          dataSource={displayData}
          renderItem={(item) => {
            const masteryValue = item.mastery || item.value || 0
            const level = getMasteryLevel(masteryValue)
            return (
              <List.Item>
                <Card
                  style={{ 
                    borderRadius: '12px', 
                    boxShadow: '0 2px 8px rgba(0,0,0,0.06)', 
                    border: 'none'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', marginBottom: '12px' }}>
                    <div style={{ 
                      width: '48px', 
                      height: '48px', 
                      borderRadius: '12px', 
                      background: `linear-gradient(135deg, ${level.color}40 0%, ${level.color}20 100%)`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: level.color,
                      fontSize: '20px',
                      marginRight: '12px'
                    }}>
                      <BookOutlined />
                    </div>
                    <div style={{ flex: 1 }}>
                      <Title level={4} style={{ margin: 0 }}>
                        {item.knowledgePoint || item.name || item.title}
                      </Title>
                      <Tag color={level.color} style={{ marginTop: '4px' }}>
                        {level.text}
                      </Tag>
                    </div>
                  </div>
                  <Progress
                    percent={Math.round(masteryValue * 100)}
                    strokeColor={level.color}
                    strokeWidth={12}
                  />
                </Card>
              </List.Item>
            )
          }}
        />
      </Spin>
    </div>
  )
}
