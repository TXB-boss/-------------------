import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { List, Card, Button, Tag, Pagination, Spin, Empty, Typography, message, Progress, Space } from 'antd'
import { PlayCircleOutlined, ExperimentOutlined, CheckCircleOutlined, ClockCircleOutlined, EyeOutlined, CalendarOutlined, TrophyOutlined } from '@ant-design/icons'
import { experimentApi } from '../../api'

const { Title, Text, Paragraph } = Typography

const statusColors: Record<number, string> = {
  0: 'default',
  1: 'blue',
  2: 'purple',
  3: 'green'
}

const statusLabels: Record<number, string> = {
  0: '未开始',
  1: '进行中',
  2: '已提交',
  3: '已批改'
}

export default function ExperimentList() {
  const [experiments, setExperiments] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const navigate = useNavigate()

  useEffect(() => {
    loadExperiments()
  }, [page])

  const loadExperiments = async () => {
    try {
      setLoading(true)
      const res: any = await experimentApi.getMyExperiments(page, 10)
      if (res.code === 200) {
        setExperiments(res.data.records || [])
        setTotal(res.data.total || 0)
      }
    } catch (error) {
      console.error('Failed to load experiments:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleStartExperiment = async (id: number) => {
    try {
      const res: any = await experimentApi.startExperiment(id)
      if (res.code === 200) {
        message.success('实验已开始')
        loadExperiments()
      }
    } catch (error) {
      message.error('开始实验失败')
    }
  }

  // 计算进度百分比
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
      <Title level={2} style={{ marginBottom: 24 }}>实验任务</Title>
      
      <Spin spinning={loading}>
        {experiments.length > 0 ? (
          <>
            <List
              grid={{ gutter: 24, column: 1, md: 2, lg: 3 }}
              dataSource={experiments}
              renderItem={(item) => {
                const progressPercent = getProgressPercent(item.taskStatus)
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
                          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                          borderTopLeftRadius: 8,
                          borderTopRightRadius: 8
                        }}>
                          <ExperimentOutlined style={{ fontSize: 56, color: '#fff' }} />
                        </div>
                      }
                      actions={[
                        <Button
                          type="primary"
                          ghost
                          icon={<EyeOutlined />}
                          onClick={() => navigate(`/experiments/${item.id}`)}
                          style={{ borderRadius: 6 }}
                        >
                          查看详情
                        </Button>,
                        !item.taskStatus || item.taskStatus === 0 ? (
                          <Button
                            type="primary"
                            icon={<PlayCircleOutlined />}
                            onClick={() => handleStartExperiment(item.id)}
                            style={{ borderRadius: 6 }}
                          >
                            开始实验
                          </Button>
                        ) : item.taskStatus === 1 ? (
                          <Button
                            type="primary"
                            icon={<ClockCircleOutlined />}
                            onClick={() => navigate(`/experiments/${item.id}`)}
                            style={{ borderRadius: 6 }}
                          >
                            继续实验
                          </Button>
                        ) : item.taskStatus === 2 || item.taskStatus === 3 ? (
                          <Button
                            type={item.taskStatus === 3 ? 'default' : 'primary'}
                            icon={<CheckCircleOutlined />}
                            onClick={() => navigate(`/experiments/${item.id}`)}
                            style={{ borderRadius: 6 }}
                          >
                            {item.taskStatus === 3 ? '查看结果' : '查看报告'}
                          </Button>
                        ) : null
                      ].filter(Boolean)}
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
                                  <Tag color={statusColors[item.taskStatus ?? 0]}>
                                    {statusLabels[item.taskStatus ?? 0]}
                                  </Tag>
                                  {item.totalScore && (
                                    <Tag icon={<TrophyOutlined />} color="blue">
                                      满分: {item.totalScore}
                                    </Tag>
                                  )}
                                </Space>
                              </div>

                              <Progress 
                                percent={progressPercent} 
                                size="small"
                                strokeColor={
                                  item.taskStatus === 3 ? '#52c41a' :
                                  item.taskStatus === 2 ? '#722ed1' :
                                  item.taskStatus === 1 ? '#1890ff' : '#d9d9d9'
                                }
                                style={{ marginBottom: 12 }}
                              />

                              {item.taskScore !== null && item.taskScore !== undefined && (
                                <div style={{ 
                                  marginBottom: 8, 
                                  color: '#52c41a', 
                                  fontWeight: 'bold',
                                  fontSize: 16,
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: 8
                                }}>
                                  <TrophyOutlined />
                                  得分: {item.taskScore}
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
              description="暂无实验"
              image={Empty.PRESENTED_IMAGE_SIMPLE}
            />
          </div>
        )}
      </Spin>
    </div>
  )
}
