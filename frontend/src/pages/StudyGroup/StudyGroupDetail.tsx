import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Card, Typography, Spin, Button, Space, Tag, Tabs, List, Avatar, Divider, Empty, Modal, message } from 'antd'
import { ArrowLeftOutlined, UserOutlined, CalendarOutlined, PlusOutlined, LogoutOutlined } from '@ant-design/icons'
import { studyGroupApi } from '../../api'

const { Title, Text, Paragraph } = Typography
const { TabPane } = Tabs

export default function StudyGroupDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [group, setGroup] = useState<any>(null)
  const [members, setMembers] = useState<any[]>([])
  const [activeTab, setActiveTab] = useState('info')
  const [isMyGroup, setIsMyGroup] = useState(false)

  useEffect(() => {
    if (id) {
      loadData()
      loadMembers()
      checkMyGroups()
    }
  }, [id])

  const loadData = async () => {
    try {
      setLoading(true)
      const res = await studyGroupApi.getGroupDetail(Number(id))
      if (res.code === 200) {
        setGroup(res.data)
      }
    } catch (error) {
      console.error('Failed to load data:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadMembers = async () => {
    try {
      const res = await studyGroupApi.getMembers(Number(id))
      if (res.code === 200) {
        setMembers(res.data || [])
      }
    } catch (error) {
      console.error('Failed to load members:', error)
    }
  }

  const checkMyGroups = async () => {
    try {
      const res = await studyGroupApi.getMyGroups()
      if (res.code === 200) {
        const myGroupIds = (res.data || []).map((g: any) => g.id)
        setIsMyGroup(myGroupIds.includes(Number(id)))
      }
    } catch (error) {
      console.error('Failed to check my groups:', error)
    }
  }

  const handleLeaveGroup = async () => {
    Modal.confirm({
      title: '确认退出小组',
      content: `确定要退出小组"${group?.name}"吗？`,
      onOk: async () => {
        try {
          const res = await studyGroupApi.leaveGroup(Number(id))
          if (res.code === 200) {
            message.success('退出小组成功！')
            navigate('/study-groups')
          } else {
            message.error(res.message || '退出小组失败')
          }
        } catch (error: any) {
          message.error(error.response?.data?.message || '退出小组失败')
        }
      }
    })
  }

  const statusColors: Record<number, string> = {
    0: 'default',
    1: 'green',
    2: 'orange'
  }

  const statusLabels: Record<number, string> = {
    0: '已解散',
    1: '正常',
    2: '已满'
  }

  if (loading) {
    return <Spin spinning style={{ display: 'flex', justifyContent: 'center', padding: '48px' }} />
  }

  if (!group) {
    return <Empty description="小组不存在" />
  }

  return (
    <div>
      <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Button type="text" icon={<ArrowLeftOutlined />} onClick={() => navigate('/study-groups')}>
          返回
        </Button>
        {isMyGroup && (
          <Button danger icon={<LogoutOutlined />} onClick={handleLeaveGroup}>
            退出小组
          </Button>
        )}
      </div>

      <Card
        title={
          <Space>
            <Avatar size={64} icon={<UserOutlined />} src={group.avatarUrl} />
            <div>
              <Title level={3} style={{ margin: 0 }}>{group.name}</Title>
              <Space>
                <Tag color={statusColors[group.status]}>{statusLabels[group.status]}</Tag>
                {group.isPublic && <Tag color="blue">公开</Tag>}
              </Space>
            </div>
          </Space>
        }
        style={{ marginBottom: 16 }}
      >
        <Paragraph type="secondary">{group.description}</Paragraph>
        <Divider />
        <div style={{ display: 'flex', justifyContent: 'space-around' }}>
          <div style={{ textAlign: 'center' }}>
            <Title level={4}>{group.currentSize}/{group.maxSize}</Title>
            <Text type="secondary">成员</Text>
          </div>
          <div style={{ textAlign: 'center' }}>
            <Title level={4}>0</Title>
            <Text type="secondary">任务</Text>
          </div>
          <div style={{ textAlign: 'center' }}>
            <Title level={4}>0</Title>
            <Text type="secondary">讨论</Text>
          </div>
        </div>
      </Card>

      <Card>
        <Tabs activeKey={activeTab} onChange={setActiveTab}>
          <TabPane tab="公告" key="announcements">
            <Empty description="暂无公告" />
          </TabPane>
          <TabPane tab="成员" key="members">
            {members.length > 0 ? (
              <List
                dataSource={members}
                renderItem={(member) => (
                  <List.Item>
                    <List.Item.Meta
                      avatar={<Avatar icon={<UserOutlined />} />}
                      title={
                        <Space>
                          <Text strong>{member.userId || '用户'}</Text>
                          {member.role === 'leader' && <Tag color="gold">组长</Tag>}
                          {member.role === 'member' && <Tag>成员</Tag>}
                        </Space>
                      }
                      description={
                        <Text type="secondary">
                          加入时间：{member.joinTime?.split('T')[0]}
                        </Text>
                      }
                    />
                  </List.Item>
                )}
              />
            ) : (
              <Empty description="暂无成员" />
            )}
          </TabPane>
          <TabPane tab="任务" key="tasks">
            <Empty description="暂无任务" />
          </TabPane>
          <TabPane tab="协作笔记" key="notes">
            <Empty description="暂无笔记" />
          </TabPane>
          <TabPane tab="共享资源" key="resources">
            <Empty description="暂无资源" />
          </TabPane>
          <TabPane tab="小组讨论" key="discussions">
            <Empty description="暂无讨论" />
          </TabPane>
          <TabPane tab="互评" key="reviews">
            <Empty description="暂无互评" />
          </TabPane>
        </Tabs>
      </Card>
    </div>
  )
}
