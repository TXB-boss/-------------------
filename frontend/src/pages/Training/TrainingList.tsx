import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { List, Card, Button, Tag, Pagination, Spin, Empty, Typography, Space, Progress, message } from 'antd'
import { TeamOutlined, CalendarOutlined, ClockCircleOutlined, EyeOutlined, UsergroupAddOutlined, TrophyOutlined } from '@ant-design/icons'
import { trainingApi } from '../../api'

const { Title, Text, Paragraph } = Typography

const statusColors: Record<number, string> = {
  0: 'default',
  1: 'blue',
  2: 'processing',
  3: 'success'
}

const statusLabels: Record<number, string> = {
  0: '未开始',
  1: '进行中',
  2: '已结束',
  3: '已完成'
}

export default function TrainingList() {
  const [trainings, setTrainings] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const navigate = useNavigate()

  useEffect(() => {
    loadTrainings()
  }, [page])

  const loadTrainings = async () => {
    try {
      setLoading(true)
      const res: any = await trainingApi.getMyTrainings(page, 10)
      if (res.code === 200) {
        setTrainings(res.data.records || [])
        setTotal(res.data.total || 0)
      }
    } catch (error) {
      console.error('Failed to load trainings:', error)
    } finally {
      setLoading(false)
    }
  }

  const getProgressPercent = (status: number | null | undefined) => {
    if (status === undefined || status === null) return 0
    if (status === 0) return 0
    if (status === 1) return 50
    if (status === 2) return 80
    if (status === 3) return 100
    return 0
  }

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto' }}>
      <Title level={2} style={{ marginBottom: 24 }}>实训项目</Title>
      
      <Spin spinning={loading}>
        {trainings.length > 0 ? (
          <>
            <List
              grid={{ gutter: 24, column: 1, md: 2, lg: 3 }}
              dataSource={trainings}
              renderItem={(item) => {
                const progressPercent = getProgressPercent(item.status)
                return (
                  <List.Item>
                    <Card
                      hoverable
                      style={{ 
                        height: '100%',
                        display: 'flex',
                        flexDirection: 'column'
                      }}
                      cover={
                        <div style={{ 
                          padding: 40, 
                          textAlign: 'center', 
                          background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                          borderTopLeftRadius: 8,
                          borderTopRightRadius: 8
                        }}>
                          <TeamOutlined style={{ fontSize: 56, color: '#fff' }} />
                        </div>
                      }
                      actions={[
                        <Button
                          type="primary"
                          ghost
                          icon={<EyeOutlined />}
                          onClick={() => navigate(`/trainings/${item.id}`)}
                          style={{ borderRadius: 6 }}
                        >
                          查看详情
                        </Button>,
                        <Button
                          type="primary"
                          icon={<UsergroupAddOutlined />}
                          onClick={() => navigate(`/trainings/${item.id}`)}
                          style={{ borderRadius: 6 }}
                        >
                          加入团队
                        </Button>
                      ]}
                    >
                      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                        <Card.Meta
                          title={
                            <Text strong style={{ fontSize: 16, display: 'block', marginBottom: 8 }}>
                              {item.name}
                            </Text>
                          }
                          description={
                            <div style={{ flex: 1 }}>
                              <Paragraph 
                                ellipsis={{ rows: 2 }}
                                style={{ color: '#666', marginBottom: 12 }}
                              >
                                {item.description}
                              </Paragraph>
                              
                              <div style={{ marginBottom: 12 }}>
                                <Space wrap>
                                  <Tag color={statusColors[item.status ?? 0]}>
                                    {statusLabels[item.status ?? 0]}
                                  </Tag>
                                  {item.totalScore && (
                                    <Tag icon={<TrophyOutlined />} color="orange">
                                      满分: {item.totalScore}
                                    </Tag>
                                  )}
                                  {item.period && (
                                    <Tag color="cyan">
                                      周期: {item.period}
                                    </Tag>
                                  )}
                                </Space>
                              </div>

                              <Progress 
                                percent={progressPercent} 
                                size="small"
                                strokeColor={
                                  item.status === 3 ? '#52c41a' :
                                  item.status === 2 ? '#1890ff' :
                                  item.status === 1 ? '#faad14' : '#d9d9d9'
                                }
                                style={{ marginBottom: 12 }}
                              />

                              {item.teamMinSize && item.teamMaxSize && (
                                <div style={{ 
                                  color: '#666', 
                                  fontSize: '12px',
                                  marginBottom: 8
                                }}>
                                  团队人数: {item.teamMinSize}-{item.teamMaxSize}人
                                </div>
                              )}

                              {item.endTime && (
                                <div style={{ 
                                  color: '#999', 
                                  fontSize: '12px',
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: 4
                                }}>
                                  <CalendarOutlined />
                                  截止: {new Date(item.endTime).toLocaleDateString()}
                                </div>
                              )}
                            </div>
                          }
                        />
                      </div>
                    </Card>
                  </List.Item>
                )
              }}
            />
            
            <div style={{ marginTop: 32, textAlign: 'center' }}>
              <Pagination
                current={page}
                total={total}
                pageSize={10}
                onChange={(p) => setPage(p)}
                showSizeChanger={false}
                showQuickJumper
                showTotal={(total, range) => `第 ${range[0]}-${range[1]} 条，共 ${total} 条`}
              />
            </div>
          </>
        ) : (
          <div style={{ padding: 100, textAlign: 'center' }}>
            <Empty 
              description="暂无实训项目"
              image={Empty.PRESENTED_IMAGE_SIMPLE}
            />
          </div>
        )}
      </Spin>
    </div>
  )
}
