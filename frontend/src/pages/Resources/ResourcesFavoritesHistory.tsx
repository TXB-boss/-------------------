import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Tabs, List, Button, Pagination, Spin, Empty, Typography, message, Card, Tag, Space, Image } from 'antd'
import { resourceApi } from '../../api'
import { StarOutlined, StarFilled, HistoryOutlined, DeleteOutlined, ClockCircleOutlined, EyeOutlined } from '@ant-design/icons'

const { Title, Text } = Typography

const typeLabels: Record<string, string> = {
  document: '文档',
  video: '视频',
  pdf: 'PDF',
  ppt: 'PPT',
  exercise: '习题'
}

const typeColors: Record<string, string> = {
  document: 'blue',
  video: 'green',
  pdf: 'red',
  ppt: 'orange',
  exercise: 'purple'
}

const cardBackgrounds: Record<string, string> = {
  document: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  video: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
  pdf: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
  ppt: 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
  exercise: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  default: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)'
}

export default function ResourcesFavoritesHistory() {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('favorites')
  const [favorites, setFavorites] = useState<any[]>([])
  const [history, setHistory] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)

  useEffect(() => {
    if (activeTab === 'favorites') {
      loadFavorites()
    } else {
      loadHistory()
    }
  }, [activeTab, page])

  const loadFavorites = async () => {
    try {
      setLoading(true)
      const res: any = await resourceApi.getFavorites({ page, size: 10 })
      if (res.code === 200) {
        setFavorites(res.data.records || [])
        setTotal(res.data.total || 0)
      }
    } catch (error) {
      console.error('Failed to load favorites:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadHistory = async () => {
    try {
      setLoading(true)
      const res: any = await resourceApi.getHistory({ page, size: 10 })
      if (res.code === 200) {
        setHistory(res.data.records || [])
        setTotal(res.data.total || 0)
      }
    } catch (error) {
      console.error('Failed to load history:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleRemoveFavorite = async (id: number, resourceId: number) => {
    try {
      const res: any = await resourceApi.removeFavorite(resourceId)
      if (res.code === 200) {
        message.success('取消收藏成功')
        loadFavorites()
      }
    } catch (error) {
      console.error('Failed to remove favorite:', error)
      message.error('取消收藏失败')
    }
  }

  const handleClearHistory = async () => {
    try {
      const res: any = await resourceApi.clearHistory()
      if (res.code === 200) {
        message.success('清空历史成功')
        loadHistory()
      }
    } catch (error) {
      console.error('Failed to clear history:', error)
      message.error('清空历史失败')
    }
  }

  const formatDuration = (seconds: number) => {
    if (!seconds) return '未知'
    if (seconds < 60) return `${seconds}秒`
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}分${secs}秒`
  }

  const formatDateTime = (dateStr: string) => {
    if (!dateStr) return '未知'
    const date = new Date(dateStr)
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const ResourceCard = ({ item, isFavorite }: { item: any; isFavorite: boolean }) => {
    const resource = item.resource
    if (!resource) {
      return (
        <List.Item>
          <Card style={{ width: '100%', borderRadius: 12 }}>
            <Text type="secondary">资源已删除</Text>
          </Card>
        </List.Item>
      )
    }

    return (
      <List.Item>
        <Card
          hoverable
          onClick={() => navigate(`/resources/${resource.id}`)}
          cover={
            <div style={{
              position: 'relative',
              height: 120,
              overflow: 'hidden',
              background: cardBackgrounds[resource.type] || cardBackgrounds.default,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              {resource.coverUrl ? (
                <Image
                  alt={resource.title}
                  src={resource.coverUrl}
                  preview={false}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    transition: 'transform 0.3s ease'
                  }}
                />
              ) : (
                <div style={{
                  fontSize: 40,
                  color: 'rgba(255,255,255,0.9)'
                }}>
                  📄
                </div>
              )}
              <div style={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                height: '50%',
                background: 'linear-gradient(to top, rgba(0,0,0,0.3), transparent)',
                pointerEvents: 'none'
              }} />
            </div>
          }
          style={{
            width: '100%',
            borderRadius: 12,
            border: 'none',
            boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            overflow: 'hidden'
          }}
          onMouseEnter={(e) => {
            const card = e.currentTarget;
            card.style.transform = 'translateY(-4px) scale(1.01)';
            card.style.boxShadow = '0 12px 24px rgba(0,0,0,0.12)';
            const img = card.querySelector('img');
            if (img) {
              img.style.transform = 'scale(1.05)';
            }
          }}
          onMouseLeave={(e) => {
            const card = e.currentTarget;
            card.style.transform = 'translateY(0) scale(1)';
            card.style.boxShadow = '0 4px 12px rgba(0,0,0,0.08)';
            const img = card.querySelector('img');
            if (img) {
              img.style.transform = 'scale(1)';
            }
          }}
          bodyStyle={{ padding: '16px' }}
          actions={isFavorite ? [
            <Button
              type="text"
              danger
              icon={<DeleteOutlined />}
              onClick={(e) => {
                e.stopPropagation();
                handleRemoveFavorite(item.id, item.resourceId);
              }}
            >
              取消收藏
            </Button>
          ] : []}
        >
          <div style={{ marginBottom: 8 }}>
            <Tag color={typeColors[resource.type] || 'default'} style={{ marginBottom: 8, borderRadius: 4 }}>
              {typeLabels[resource.type] || resource.type}
            </Tag>
          </div>
          <Text strong style={{ fontSize: 14, display: 'block', marginBottom: 6, color: '#333' }} ellipsis={{ rows: 1 }}>
            {resource.title}
          </Text>
          <Text type="secondary" style={{ fontSize: 12, display: 'block', color: '#666' }} ellipsis={{ rows: 1 }}>
            {resource.description}
          </Text>

          <div style={{
            marginTop: 12,
            paddingTop: 12,
            borderTop: '1px solid #f0f0f0',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            {isFavorite ? (
              <Space>
                <StarFilled style={{ color: '#faad14' }} />
                <Text type="secondary" style={{ fontSize: 12 }}>
                  收藏于 {formatDateTime(item.createTime)}
                </Text>
              </Space>
            ) : (
              <Space direction="vertical" size="small" style={{ width: '100%' }}>
                <Space>
                  <ClockCircleOutlined style={{ color: '#999' }} />
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    浏览时长: {formatDuration(item.viewDuration)}
                  </Text>
                </Space>
                <Space>
                  <EyeOutlined style={{ color: '#999' }} />
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    上次位置: {item.lastPosition || 0}
                  </Text>
                </Space>
                <Text type="secondary" style={{ fontSize: 11 }}>
                  浏览于 {formatDateTime(item.createTime)}
                </Text>
              </Space>
            )}
          </div>
        </Card>
      </List.Item>
    )
  }

  const tabItems = [
    {
      key: 'favorites',
      label: (
        <span>
          <StarOutlined />
          我的收藏
        </span>
      ),
      children: (
        <Spin spinning={loading}>
          {favorites.length > 0 ? (
            <>
              <List
                grid={{ gutter: [16, 16], xs: 1, sm: 2, md: 2, lg: 3, xl: 3, xxl: 4 }}
                dataSource={favorites}
                renderItem={(item) => <ResourceCard item={item} isFavorite={true} />}
              />
              <Pagination
                current={page}
                total={total}
                pageSize={10}
                onChange={(p) => setPage(p)}
                style={{ marginTop: 24, textAlign: 'center' }}
              />
            </>
          ) : (
            <Empty description="暂无收藏" />
          )}
        </Spin>
      )
    },
    {
      key: 'history',
      label: (
        <span>
          <HistoryOutlined />
          浏览历史
        </span>
      ),
      children: (
        <Spin spinning={loading}>
          {history.length > 0 ? (
            <>
              <div style={{ marginBottom: 16, textAlign: 'right' }}>
                <Button danger icon={<DeleteOutlined />} onClick={handleClearHistory}>
                  清空历史
                </Button>
              </div>
              <List
                grid={{ gutter: [16, 16], xs: 1, sm: 2, md: 2, lg: 3, xl: 3, xxl: 4 }}
                dataSource={history}
                renderItem={(item) => <ResourceCard item={item} isFavorite={false} />}
              />
              <Pagination
                current={page}
                total={total}
                pageSize={10}
                onChange={(p) => setPage(p)}
                style={{ marginTop: 24, textAlign: 'center' }}
              />
            </>
          ) : (
            <Empty description="暂无浏览历史" />
          )}
        </Spin>
      )
    }
  ]

  return (
    <div style={{ padding: '0 8px' }}>
      <Title level={3} style={{ marginBottom: 24 }}>收藏与历史</Title>
      <Tabs activeKey={activeTab} onChange={setActiveTab} items={tabItems} />
    </div>
  )
}
