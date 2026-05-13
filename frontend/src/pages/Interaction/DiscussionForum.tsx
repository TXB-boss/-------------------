import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { List, Card, Input, Button, Avatar, Pagination, Spin, Empty, Space, Typography, Modal, message } from 'antd'
import { UserOutlined, PlusOutlined, EyeOutlined, LikeOutlined } from '@ant-design/icons'
import { interactionApi } from '../../api'

const { Title, Text } = Typography
const { TextArea } = Input

export default function DiscussionForum() {
  const navigate = useNavigate()
  const [posts, setPosts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [createModalVisible, setCreateModalVisible] = useState(false)
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    loadPosts()
  }, [page])

  const loadPosts = async () => {
    try {
      setLoading(true)
      const res: any = await interactionApi.getForumPosts(1, page, 10)
      if (res.code === 200) {
        setPosts(res.data.records || [])
        setTotal(res.data.total || 0)
      }
    } catch (error) {
      console.error('Failed to load posts:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreatePost = async () => {
    if (!title.trim() || !content.trim()) {
      message.warning('请填写完整信息')
      return
    }
    try {
      setSubmitting(true)
      const res: any = await interactionApi.createForumPost({ courseId: 1, title, content })
      if (res.code === 200) {
        message.success('发帖成功')
        setCreateModalVisible(false)
        setTitle('')
        setContent('')
        loadPosts()
      }
    } catch (error) {
      message.error('发帖失败')
    } finally {
      setSubmitting(false)
    }
  }

  const handleViewDetail = (id: number) => {
    navigate(`/interaction/forum/${id}`)
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <Title level={3} style={{ margin: 0 }}>讨论区</Title>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => setCreateModalVisible(true)}
        >
          发表话题
        </Button>
      </div>
      <Spin spinning={loading}>
        {posts.length > 0 ? (
          <>
            <List
              dataSource={posts}
              renderItem={(item) => (
                <List.Item>
                  <Card
                    hoverable
                    size="small"
                    style={{ width: '100%' }}
                    onClick={() => handleViewDetail(item.id)}
                    actions={[
                      <Space>
                        <EyeOutlined /> {item.viewCount || 0}
                      </Space>,
                      <Space>
                        <LikeOutlined /> {item.replyCount || 0}
                      </Space>
                    ]}
                  >
                    <List.Item.Meta
                      avatar={<Avatar icon={<UserOutlined />} />}
                      title={
                        <Space>
                          {item.isTop && <Text type="warning">[置顶]</Text>}
                          {item.isEssence && <Text type="success">[精华]</Text>}
                          <Text strong>{item.title}</Text>
                        </Space>
                      }
                      description={
                        <div>
                          <Text>{item.content}</Text>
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
          <Empty description="暂无话题" />
        )}
      </Spin>
      <Modal
        title="发表话题"
        open={createModalVisible}
        onOk={handleCreatePost}
        onCancel={() => { setCreateModalVisible(false); setTitle(''); setContent('') }}
        confirmLoading={submitting}
        okText="发表"
        cancelText="取消"
      >
        <Input
          placeholder="话题标题"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          style={{ marginBottom: 12 }}
        />
        <TextArea
          rows={6}
          placeholder="话题内容"
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />
      </Modal>
    </div>
  )
}
