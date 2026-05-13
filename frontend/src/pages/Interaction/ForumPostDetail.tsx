import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Card, Input, Button, Avatar, List, Spin, Empty, Space, Typography, message } from 'antd'
import { UserOutlined, ArrowLeftOutlined, SendOutlined } from '@ant-design/icons'
import { interactionApi } from '../../api'

const { Title, Text } = Typography
const { TextArea } = Input

export default function ForumPostDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [post, setPost] = useState<any>(null)
  const [replies, setReplies] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [replyContent, setReplyContent] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (id) {
      loadPostDetail()
      loadReplies()
    }
  }, [id])

  const loadPostDetail = async () => {
    try {
      setLoading(true)
      const res: any = await interactionApi.getForumPostDetail(parseInt(id!))
      if (res.code === 200) {
        setPost(res.data)
      }
    } catch (error) {
      console.error('Failed to load post detail:', error)
      message.error('加载帖子详情失败')
    } finally {
      setLoading(false)
    }
  }

  const loadReplies = async () => {
    if (!id) return;
    try {
      const res: any = await interactionApi.getForumReplies(parseInt(id));
      if (res.code === 200) {
        setReplies(res.data.records || []);
      }
    } catch (error) {
      console.error('Failed to load replies:', error);
    }
  }

  const handleReply = async () => {
    if (!replyContent.trim()) {
      message.warning('请输入回复内容')
      return
    }
    try {
      setSubmitting(true)
      const res: any = await interactionApi.replyForumPost({ postId: parseInt(id!), content: replyContent })
      if (res.code === 200) {
        message.success('回复成功')
        setReplyContent('')
        loadPostDetail()
        loadReplies()
      }
    } catch (error) {
      message.error('回复失败')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <Spin size="large" />
      </div>
    )
  }

  if (!post) {
    return (
      <div>
        <Button
          icon={<ArrowLeftOutlined />}
          onClick={() => navigate('/interaction/forum')}
          style={{ marginBottom: 16 }}
        >
          返回讨论区
        </Button>
        <Empty description="帖子不存在" />
      </div>
    )
  }

  return (
    <div>
      <Button
        icon={<ArrowLeftOutlined />}
        onClick={() => navigate('/interaction/forum')}
        style={{ marginBottom: 16 }}
      >
        返回讨论区
      </Button>

      <Card>
        <div style={{ marginBottom: 16 }}>
          <Title level={3}>{post.title}</Title>
          <Space style={{ marginBottom: 12 }}>
              <Avatar icon={<UserOutlined />} />
              <Text strong>用户{post.userId}</Text>
              <Text type="secondary">{post.createTime}</Text>
              {post.isTop && <Text type="warning">[置顶]</Text>}
              {post.isEssence && <Text type="success">[精华]</Text>}
            </Space>
          <div style={{ marginBottom: 16 }}>
            <Text>{post.content}</Text>
          </div>
          <Space>
            <Text type="secondary">浏览 {post.viewCount || 0}</Text>
            <Text type="secondary">回复 {post.replyCount || 0}</Text>
          </Space>
        </div>
      </Card>

      <Card title="发表回复" style={{ marginTop: 16 }}>
        <TextArea
          rows={4}
          placeholder="写下您的回复..."
          value={replyContent}
          onChange={(e) => setReplyContent(e.target.value)}
          style={{ marginBottom: 12 }}
        />
        <div style={{ textAlign: 'right' }}>
          <Button
            type="primary"
            icon={<SendOutlined />}
            onClick={handleReply}
            loading={submitting}
          >
            发表回复
          </Button>
        </div>
      </Card>

      <Card title={`回复列表 (${replies.length})`} style={{ marginTop: 16 }}>
        {replies.length > 0 ? (
          <List
            dataSource={replies}
            renderItem={(item) => (
              <List.Item>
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
              </List.Item>
            )}
          />
        ) : (
          <Empty description="暂无回复" />
        )}
      </Card>
    </div>
  )
}
