import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Card, Button, Tag, Space, Typography, message, Spin, Descriptions, Divider } from 'antd'
import {
  FileTextOutlined,
  VideoCameraOutlined,
  DownloadOutlined,
  StarOutlined,
  StarFilled,
  ArrowLeftOutlined,
  ClockCircleOutlined,
  EyeOutlined
} from '@ant-design/icons'
import { resourceApi } from '../../api'

const { Title, Paragraph, Text } = Typography

const typeIcons: Record<string, any> = {
  document: <FileTextOutlined />,
  video: <VideoCameraOutlined />,
  pdf: <FileTextOutlined />,
  ppt: <FileTextOutlined />,
  exercise: <FileTextOutlined />
}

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

export default function ResourceDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [resource, setResource] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [isFavorite, setIsFavorite] = useState(false)
  const [actionLoading, setActionLoading] = useState(false)

  useEffect(() => {
    if (id) {
      loadResourceDetail()
      checkFavoriteStatus()
    }
  }, [id])

  const loadResourceDetail = async () => {
    try {
      setLoading(true)
      const res: any = await resourceApi.getResourceDetail(Number(id))
      if (res.code === 200) {
        setResource(res.data)
      }
    } catch (error) {
      console.error('Failed to load resource detail:', error)
      message.error('加载资源详情失败')
    } finally {
      setLoading(false)
    }
  }

  const checkFavoriteStatus = async () => {
    try {
      const res: any = await resourceApi.checkFavorite(Number(id))
      if (res.code === 200) {
        setIsFavorite(res.data)
      }
    } catch (error) {
      console.error('Failed to check favorite status:', error)
    }
  }

  const handleToggleFavorite = async () => {
    try {
      setActionLoading(true)
      if (isFavorite) {
        const res: any = await resourceApi.removeFavorite(Number(id))
        if (res.code === 200) {
          setIsFavorite(false)
          message.success('已取消收藏')
        }
      } else {
        const res: any = await resourceApi.addFavorite(Number(id))
        if (res.code === 200) {
          setIsFavorite(true)
          message.success('收藏成功')
        }
      }
    } catch (error) {
      console.error('Failed to toggle favorite:', error)
      message.error('操作失败')
    } finally {
      setActionLoading(false)
    }
  }

  const handleDownload = () => {
    if (resource?.fileUrl) {
      window.open(resource.fileUrl, '_blank')
      message.info('开始下载')
    }
  }

  const handleAddHistory = async () => {
    try {
      await resourceApi.addHistory(Number(id), 60, 0)
    } catch (error) {
      console.error('Failed to add history:', error)
    }
  }

  const formatFileSize = (bytes: number) => {
    if (!bytes) return '未知'
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB'
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB'
  }

  const formatDuration = (seconds: number) => {
    if (!seconds) return '未知'
    const h = Math.floor(seconds / 3600)
    const m = Math.floor((seconds % 3600) / 60)
    const s = seconds % 60
    if (h > 0) {
      return `${h}小时${m}分钟`
    }
    return `${m}分钟${s}秒`
  }

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <Spin size="large" />
      </div>
    )
  }

  if (!resource) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <Text type="secondary">资源不存在</Text>
      </div>
    )
  }

  return (
    <div>
      <Button
        icon={<ArrowLeftOutlined />}
        onClick={() => navigate(-1)}
        style={{ marginBottom: 16 }}
      >
        返回
      </Button>

      <Card>
        <div style={{ display: 'flex', gap: 24, marginBottom: 24 }}>
          {/* 资源封面/图标 */}
          <div style={{ flexShrink: 0 }}>
            {resource.coverUrl ? (
              <img
                src={resource.coverUrl}
                alt={resource.title}
                style={{
                  width: 200,
                  height: 150,
                  objectFit: 'cover',
                  borderRadius: 8
                }}
              />
            ) : (
              <div
                style={{
                  width: 200,
                  height: 150,
                  backgroundColor: '#f0f0f0',
                  borderRadius: 8,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 48
                }}
              >
                {typeIcons[resource.type] || <FileTextOutlined />}
              </div>
            )}
          </div>

          {/* 资源信息 */}
          <div style={{ flex: 1 }}>
            <Title level={3} style={{ marginBottom: 16 }}>
              {resource.title}
            </Title>

            <Space style={{ marginBottom: 16 }}>
              <Tag color={typeColors[resource.type] || 'default'}>
                {typeLabels[resource.type] || resource.type}
              </Tag>
              {resource.isPublic ? (
                <Tag color="green">公开</Tag>
              ) : (
                <Tag color="orange">私有</Tag>
              )}
            </Space>

            <Paragraph style={{ marginBottom: 16 }}>
              {resource.description || '暂无描述'}
            </Paragraph>

            <Space>
              <Button
                type="primary"
                icon={<DownloadOutlined />}
                onClick={handleDownload}
              >
                下载资源
              </Button>
              <Button
                icon={isFavorite ? <StarFilled /> : <StarOutlined />}
                onClick={handleToggleFavorite}
                loading={actionLoading}
                type={isFavorite ? 'default' : 'default'}
              >
                {isFavorite ? '已收藏' : '收藏'}
              </Button>
            </Space>
          </div>
        </div>

        <Divider />

        <Descriptions bordered column={2}>
          <Descriptions.Item label="文件名">
            {resource.fileName || '未知'}
          </Descriptions.Item>
          <Descriptions.Item label="文件大小">
            {formatFileSize(resource.fileSize)}
          </Descriptions.Item>
          {resource.duration && (
            <Descriptions.Item label="时长">
              {formatDuration(resource.duration)}
            </Descriptions.Item>
          )}
          <Descriptions.Item label="浏览量">
            <Space>
              <EyeOutlined />
              {resource.viewCount || 0}
            </Space>
          </Descriptions.Item>
          <Descriptions.Item label="下载量">
            {resource.downloadCount || 0}
          </Descriptions.Item>
          <Descriptions.Item label="上传时间">
            {resource.createTime ? new Date(resource.createTime).toLocaleString() : '未知'}
          </Descriptions.Item>
        </Descriptions>
      </Card>
    </div>
  )
}