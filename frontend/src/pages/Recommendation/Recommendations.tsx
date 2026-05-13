import { useState, useEffect } from 'react'
import { List, Card, Typography, Spin, Empty, Tag, Space, Button, message, Tabs, Badge } from 'antd'
import { 
  BookOutlined, 
  VideoCameraOutlined, 
  StarOutlined, 
  WarningOutlined, 
  EyeOutlined,
  CheckCircleOutlined,
  FireOutlined,
  RocketOutlined
} from '@ant-design/icons'
import { recommendationApi, learningWarningApi } from '../../api'
import { useNavigate } from 'react-router-dom'

const { Title, Text, Paragraph } = Typography

const typeIcons: Record<string, any> = {
  COURSE: <BookOutlined />,
  course: <BookOutlined />,
  RESOURCE: <VideoCameraOutlined />,
  resource: <VideoCameraOutlined />,
  PATH: <RocketOutlined />,
  path: <RocketOutlined />
}

const typeLabels: Record<string, string> = {
  COURSE: '课程',
  course: '课程',
  RESOURCE: '资源',
  resource: '资源',
  PATH: '学习路径',
  path: '学习路径'
}

const typeColors: Record<string, string> = {
  COURSE: '#1890ff',
  course: '#1890ff',
  RESOURCE: '#52c41a',
  resource: '#52c41a',
  PATH: '#722ed1',
  path: '#722ed1'
}

const levelColors: Record<number, string> = {
  1: '#52c41a',
  2: '#faad14',
  3: '#ff4d4f'
}

export default function Recommendations() {
  const [loading, setLoading] = useState(true)
  const [recommendations, setRecommendations] = useState<any[]>([])
  const [warnings, setWarnings] = useState<any[]>([])
  const [activeTab, setActiveTab] = useState('all')
  const navigate = useNavigate()

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      const [recRes, warningRes]: any[] = await Promise.all([
        recommendationApi.getRecommendations(1, 20),
        learningWarningApi.getWarningList(1, 10)
      ])
      if (recRes.code === 200) {
        setRecommendations(recRes.data.records || [])
      }
      if (warningRes.code === 200) {
        setWarnings(warningRes.data.records || [])
      }
    } catch (error) {
      console.error('Failed to load data:', error)
      message.error('加载数据失败')
    } finally {
      setLoading(false)
    }
  }

  const handleView = (item: any) => {
    const type = item.recommendationType?.toLowerCase() || item.type?.toLowerCase()
    
    if (type === 'course' || type === 'courses') {
      if (item.relatedId) {
        navigate(`/courses/${item.relatedId}`)
      } else {
        message.warning('课程信息不完整，无法查看详情')
      }
    } else if (type === 'resource' || type === 'resources') {
      if (item.relatedId) {
        navigate(`/resources/${item.relatedId}`)
      } else {
        message.warning('资源信息不完整，无法查看详情')
      }
    } else if (type === 'path') {
      navigate('/learning-path')
    } else {
      message.info('该类型推荐暂不支持查看详情')
    }
  }

  const handleWarningClick = (item: any) => {
    if (!item.isHandled) {
      learningWarningApi.handleWarning(item.id).then(() => {
        message.success('已处理')
        loadData()
      }).catch(() => {
        message.error('处理失败')
      })
    }
  }

  const getFilteredRecommendations = () => {
    if (activeTab === 'all') return recommendations
    return recommendations.filter(item => 
      (item.recommendationType?.toLowerCase() === activeTab) || 
      (item.type?.toLowerCase() === activeTab)
    )
  }

  const filteredRecommendations = getFilteredRecommendations()

  return (
    <div style={{ padding: 24, background: '#f5f5f5', minHeight: '100vh' }}>
      <div style={{ marginBottom: 24 }}>
        <Title level={2} style={{ margin: 0, color: '#1a1a1a' }}>智能推荐</Title>
        <Text type="secondary">基于您的学习行为和偏好，为您个性化推荐</Text>
      </div>

      <Spin spinning={loading}>
        {warnings.length > 0 && (
          <Card 
            title={
              <Space>
                <Badge count={warnings.filter(w => !w.isHandled).length} style={{ backgroundColor: '#ff4d4f' }} />
                <span>学习预警</span>
              </Space>
            } 
            style={{ 
              marginBottom: 24, 
              borderRadius: 12,
              boxShadow: '0 2px 8px rgba(255, 77, 79, 0.1)',
              border: '1px solid #fff1f0'
            }}
            styles={{
              header: {
                background: 'linear-gradient(135deg, #fff1f0 0%, #ffffff 100%)',
                borderBottom: '1px solid #ffa39e',
                borderRadius: '12px 12px 0 0'
              }
            }}
          >
            <List
              dataSource={warnings}
              renderItem={(item) => (
                <List.Item
                  style={{ 
                    padding: '16px 0', 
                    borderBottom: '1px solid #f0f0f0',
                    cursor: item.isHandled ? 'default' : 'pointer',
                    opacity: item.isHandled ? 0.6 : 1
                  }}
                  onClick={() => handleWarningClick(item)}
                >
                  <Space style={{ width: '100%' }}>
                    <div style={{ 
                      fontSize: 28, 
                      color: levelColors[item.level] || '#ff4d4f',
                      display: 'flex',
                      alignItems: 'center',
                      flexShrink: 0
                    }}>
                      <WarningOutlined />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <Space wrap>
                        <Text strong style={{ fontSize: 15 }}>{item.title}</Text>
                        {item.isHandled && (
                          <Tag color="success" icon={<CheckCircleOutlined />}>已处理</Tag>
                        )}
                      </Space>
                      <Paragraph ellipsis={{ rows: 2 }} style={{ margin: '4px 0 0 0', color: '#666' }}>
                        {item.content}
                      </Paragraph>
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        {item.createTime}
                      </Text>
                    </div>
                  </Space>
                </List.Item>
              )}
            />
          </Card>
        )}

        <Card 
          style={{ 
            borderRadius: 12,
            boxShadow: '0 2px 12px rgba(0, 0, 0, 0.08)'
          }}
          styles={{
            body: { padding: '16px 24px 24px' }
          }}
        >
          <Tabs 
            activeKey={activeTab} 
            onChange={setActiveTab}
            style={{ marginBottom: 24 }}
            items={[
              { key: 'all', label: '全部推荐' },
              { key: 'course', label: '课程推荐' },
              { key: 'resource', label: '资源推荐' },
              { key: 'path', label: '学习路径' }
            ]}
          />

          {filteredRecommendations.length > 0 ? (
            <List
              grid={{ gutter: 20, xs: 1, sm: 1, md: 2, lg: 2, xl: 3, xxl: 3 }}
              dataSource={filteredRecommendations}
              renderItem={(item) => {
                const type = item.recommendationType || item.type
                const color = typeColors[type] || '#1890ff'
                
                return (
                  <List.Item style={{ display: 'flex' }}>
                    <Card
                      hoverable
                      style={{ 
                        width: '100%',
                        height: '100%',
                        borderRadius: 12,
                        transition: 'all 0.3s ease',
                        border: item.status === 1 ? '2px solid #52c41a' : '1px solid #f0f0f0'
                      }}
                      cover={
                        <div style={{ 
                          height: 120, 
                          background: `linear-gradient(135deg, ${color}15 0%, ${color}08 100%)`,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          borderRadius: '12px 12px 0 0'
                        }}>
                          <div style={{ fontSize: 56, color }}>
                            {typeIcons[type] || <StarOutlined />}
                          </div>
                        </div>
                      }
                      actions={[
                        <Button 
                          type="primary" 
                          ghost 
                          icon={<EyeOutlined />}
                          onClick={() => handleView(item)}
                          style={{ borderRadius: 6 }}
                        >
                          查看详情
                        </Button>
                      ]}
                    >
                      <Card.Meta
                        title={
                          <Space wrap style={{ width: '100%' }}>
                            <Text strong style={{ fontSize: 16 }}>{item.title}</Text>
                            <Tag color={color} style={{ margin: 0 }}>
                              {typeLabels[type]}
                            </Tag>
                            {item.priority && item.priority >= 2 && (
                              <Tag color="warning" icon={<FireOutlined />}>
                                热门
                              </Tag>
                            )}
                          </Space>
                        }
                        description={
                          <div style={{ marginTop: 12 }}>
                            <Paragraph ellipsis={{ rows: 2 }} style={{ color: '#666', marginBottom: 12 }}>
                              {item.description}
                            </Paragraph>
                            
                            <div style={{ 
                              display: 'flex', 
                              alignItems: 'center', 
                              gap: 8, 
                              marginBottom: 8,
                              color: '#faad14'
                            }}>
                              <StarOutlined />
                              <Text style={{ color: '#faad14' }}>
                                推荐理由
                              </Text>
                            </div>
                            
                            {item.reason && (
                              <Text type="secondary" style={{ 
                                fontSize: 13, 
                                display: 'block', 
                                lineHeight: '1.6',
                                background: '#fafafa',
                                padding: '8px 12px',
                                borderRadius: 6
                              }}>
                                {item.reason}
                              </Text>
                            )}
                          </div>
                        }
                      />
                    </Card>
                  </List.Item>
                )
              }}
            />
          ) : (
            <Empty 
              description="暂无推荐" 
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              style={{ padding: '60px 0' }}
            >
              <Button type="primary" onClick={loadData}>
                刷新
              </Button>
            </Empty>
          )}
        </Card>
      </Spin>
    </div>
  )
}
