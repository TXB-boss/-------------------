import { useState, useEffect } from 'react'
import { List, Card, Badge, Pagination, Spin, Empty, Typography, Button, Space, Tag, message } from 'antd'
import { BellOutlined, CheckOutlined } from '@ant-design/icons'
import { useDispatch } from 'react-redux'
import { AppDispatch } from '../../store'
import { decrementUnreadCount, resetUnreadCount } from '../../store/slices/notificationSlice'
import { interactionApi } from '../../api'

const { Title, Text } = Typography

const typeColors: Record<string, string> = {
  '1': 'blue',
  '2': 'orange',
  '3': 'green',
  '4': 'purple'
}

const typeLabels: Record<string, string> = {
  '1': '作业',
  '2': '考试',
  '3': '公告',
  '4': '系统'
}

export default function Messages() {
  const [messages, setMessages] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [type, setType] = useState<string>()
  const dispatch = useDispatch<AppDispatch>()

  useEffect(() => {
    loadMessages()
  }, [page, type])

  const loadMessages = async () => {
    try {
      setLoading(true)
      const res: any = await interactionApi.getMyMessages(type, page, 10)
      if (res.code === 200) {
        setMessages(res.data.records || [])
        setTotal(res.data.total || 0)
      }
    } catch (error) {
      console.error('Failed to load messages:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleMarkAsRead = async (id: number) => {
    try {
      await interactionApi.markAsRead(id)
      message.success('已标记为已读')
      dispatch(decrementUnreadCount())
      loadMessages()
    } catch (error) {
      message.error('标记失败')
    }
  }

  const handleMarkAllAsRead = async () => {
    try {
      await interactionApi.markAllAsRead()
      message.success('全部已标记为已读')
      dispatch(resetUnreadCount())
      loadMessages()
    } catch (error) {
      message.error('标记失败')
    }
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <Title level={3} style={{ margin: 0 }}>消息通知</Title>
        <Button
          type="primary"
          icon={<CheckOutlined />}
          onClick={handleMarkAllAsRead}
        >
          全部已读
        </Button>
      </div>
      <Space style={{ marginBottom: 16 }}>
        {Object.keys(typeLabels).map((t) => (
          <Button
            key={t}
            type={type === t ? 'primary' : 'default'}
            onClick={() => { setType(type === t ? undefined : t); setPage(1) }}
          >
            {typeLabels[t]}
          </Button>
        ))}
      </Space>
      <Spin spinning={loading}>
        {messages.length > 0 ? (
          <>
            <List
              dataSource={messages}
              renderItem={(item) => (
                <List.Item>
                  <Card
                    size="small"
                    style={{ width: '100%', backgroundColor: item.isRead ? '#fff' : '#f5f7fa' }}
                    actions={[
                      !item.isRead && (
                        <Button
                          type="text"
                          icon={<CheckOutlined />}
                          onClick={() => handleMarkAsRead(item.id)}
                        >
                          标记已读
                        </Button>
                      )
                    ].filter(Boolean)}
                  >
                    <List.Item.Meta
                        avatar={
                          <Badge dot={!item.isRead}>
                            <BellOutlined style={{ fontSize: 24, color: '#1890ff' }} />
                          </Badge>
                        }
                        title={
                          <Space>
                            <Tag color={typeColors[String(item.type)] || 'default'}>
                              {typeLabels[String(item.type)] || item.type}
                            </Tag>
                            <Text strong>{item.title}</Text>
                          </Space>
                        }
                      description={
                        <div>
                          <Text type="secondary">{item.content}</Text>
                          <br />
                          <Text type="secondary" style={{ fontSize: 12 }}>
                            {item.createTime}
                          </Text>
                        </div>
                      }
                    />
                  </Card>
                </List.Item>
              )}
            />
            <Pagination
              current={page}
              total={total}
              pageSize={10}
              onChange={(p) => setPage(p)}
              style={{ marginTop: 16, textAlign: 'center' }}
            />
          </>
        ) : (
          <Empty description="暂无消息" />
        )}
      </Spin>
    </div>
  )
}
