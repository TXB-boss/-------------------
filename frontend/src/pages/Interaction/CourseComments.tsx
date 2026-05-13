import { useState, useEffect } from 'react'
import { List, Card, Input, Button, Avatar, Pagination, Spin, Empty, Space, Typography, message, Popconfirm } from 'antd'
import { UserOutlined, LikeOutlined, SendOutlined, DeleteOutlined } from '@ant-design/icons'
import { interactionApi } from '../../api'

const { Title, Text } = Typography
const { TextArea } = Input

export default function CourseComments() {
  const [comments, setComments] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [content, setContent] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [currentUserId] = useState(1) // 模拟当前用户ID

  useEffect(() => {
    loadComments()
  }, [page])

  const loadComments = async () => {
    try {
      setLoading(true)
      const res: any = await interactionApi.getCourseComments(1, page, 10)
      if (res.code === 200) {
        setComments(res.data.records || [])
        setTotal(res.data.total || 0)
      }
    } catch (error) {
      console.error('Failed to load comments:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async () => {
    if (!content.trim()) {
      message.warning('请输入评论内容')
      return
    }
    try {
      setSubmitting(true)
      const res: any = await interactionApi.addComment({ courseId: 1, content })
      if (res.code === 200) {
        message.success('评论成功')
        setContent('')
        loadComments()
      }
    } catch (error) {
      message.error('评论失败')
    } finally {
      setSubmitting(false)
    }
  }

  const handleLike = async (id: number) => {
    try {
      await interactionApi.likeComment(id)
      message.success('点赞成功')
      loadComments()
    } catch (error) {
      message.error('点赞失败')
    }
  }

  const handleDelete = async (id: number) => {
    try {
      const res: any = await interactionApi.deleteComment(id)
      if (res.code === 200) {
        message.success('删除成功')
        loadComments()
      }
    } catch (error) {
      message.error('删除失败')
    }
  }

  return (
    <div>
      <Title level={3}>课程评论</Title>
      <Card style={{ marginBottom: 16 }}>
        <TextArea
          rows={4}
          placeholder="发表您的评论..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />
        <div style={{ marginTop: 8, textAlign: 'right' }}>
          <Button
            type="primary"
            icon={<SendOutlined />}
            onClick={handleSubmit}
            loading={submitting}
          >
            发表评论
          </Button>
        </div>
      </Card>
      <Spin spinning={loading}>
        {comments.length > 0 ? (
          <>
            <List
              dataSource={comments}
              renderItem={(item) => (
                <List.Item>
                  <Card size="small" style={{ width: '100%' }}>
                    <List.Item.Meta
                      avatar={<Avatar icon={<UserOutlined />} />}
                      title={
                        <Space>
                          <Text strong>用户{item.userId}</Text>
                          <Text type="secondary" style={{ fontSize: 12 }}>
                            {item.createTime}
                          </Text>
                        </Space>
                      }
                      description={item.content}
                    />
                    <div style={{ marginTop: 8, textAlign: 'right' }}>
                      <Space>
                        <Button
                          type="text"
                          icon={<LikeOutlined />}
                          onClick={() => handleLike(item.id)}
                        >
                          {item.likeCount || 0}
                        </Button>
                        {item.userId === currentUserId && (
                          <Popconfirm
                            title="确定要删除这条评论吗？"
                            onConfirm={() => handleDelete(item.id)}
                            okText="确定"
                            cancelText="取消"
                          >
                            <Button
                              type="text"
                              danger
                              icon={<DeleteOutlined />}
                            >
                              删除
                            </Button>
                          </Popconfirm>
                        )}
                      </Space>
                    </div>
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
          <Empty description="暂无评论" />
        )}
      </Spin>
    </div>
  )
}
