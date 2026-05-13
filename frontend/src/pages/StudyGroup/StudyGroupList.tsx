import { useState, useEffect } from 'react'
import { List, Card, Typography, Spin, Empty, Button, Space, Tag, Avatar, Tabs, message, Modal } from 'antd'
import { TeamOutlined, PlusOutlined, UserOutlined, CalendarOutlined, LogoutOutlined, LoginOutlined } from '@ant-design/icons'
import { studyGroupApi } from '../../api'
import { useNavigate } from 'react-router-dom'

const { Title, Text } = Typography
const { TabPane } = Tabs

export default function StudyGroupList() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [allGroups, setAllGroups] = useState<any[]>([])
  const [myGroups, setMyGroups] = useState<any[]>([])
  const [myGroupIds, setMyGroupIds] = useState<Set<number>>(new Set())

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      const [allRes, myRes] = await Promise.all([
        studyGroupApi.getAllGroups(),
        studyGroupApi.getMyGroups()
      ])
      if (allRes.code === 200) {
        setAllGroups(allRes.data || [])
      }
      if (myRes.code === 200) {
        const groups = myRes.data || []
        setMyGroups(groups)
        setMyGroupIds(new Set(groups.map((g: any) => g.id)))
      }
    } catch (error) {
      console.error('Failed to load data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleJoinGroup = async (groupId: number) => {
    try {
      const res = await studyGroupApi.joinGroup(groupId)
      if (res.code === 200) {
        message.success('加入小组成功！')
        loadData()
      } else {
        message.error(res.message || '加入小组失败')
      }
    } catch (error: any) {
      message.error(error.response?.data?.message || '加入小组失败')
    }
  }

  const handleLeaveGroup = async (groupId: number, groupName: string) => {
    Modal.confirm({
      title: '确认退出小组',
      content: `确定要退出小组"${groupName}"吗？`,
      onOk: async () => {
        try {
          const res = await studyGroupApi.leaveGroup(groupId)
          if (res.code === 200) {
            message.success('退出小组成功！')
            loadData()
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

  const renderGroupCard = (group: any, showActions: boolean = true) => {
    const isInGroup = myGroupIds.has(group.id)
    const isFull = group.currentSize >= group.maxSize

    return (
      <List.Item key={group.id}>
        <Card
          hoverable
          onClick={(e) => {
            // 避免点击按钮时触发卡片跳转
            if (!(e.target as HTMLElement).closest('button')) {
              navigate(`/study-groups/${group.id}`)
            }
          }}
          title={
            <Space>
              <Avatar icon={<UserOutlined />} src={group.avatarUrl} />
              <Text strong>{group.name}</Text>
              <Tag color={statusColors[group.status]}>{statusLabels[group.status]}</Tag>
            </Space>
          }
          extra={
            <Space>
              {group.isPublic && <Tag color="blue">公开</Tag>}
            </Space>
          }
        >
          {group.description && (
            <Text type="secondary" style={{ display: 'block', marginBottom: 12 }}>
              {group.description}
            </Text>
          )}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <Space>
              <UserOutlined />
              <Text type="secondary">{group.currentSize}/{group.maxSize}人</Text>
            </Space>
            <Space>
              <CalendarOutlined />
              <Text type="secondary">创建于 {group.createTime?.split('T')[0]}</Text>
            </Space>
          </div>
          {showActions && (
            <div style={{ marginTop: 16, display: 'flex', justifyContent: 'flex-end' }}>
              {isInGroup ? (
                <Button
                  danger
                  icon={<LogoutOutlined />}
                  onClick={(e) => {
                    e.stopPropagation()
                    handleLeaveGroup(group.id, group.name)
                  }}
                >
                  退出小组
                </Button>
              ) : (
                <Button
                  type="primary"
                  icon={<LoginOutlined />}
                  disabled={isFull || group.status !== 1}
                  onClick={(e) => {
                    e.stopPropagation()
                    handleJoinGroup(group.id)
                  }}
                >
                  {isFull ? '已满' : '加入小组'}
                </Button>
              )}
            </div>
          )}
        </Card>
      </List.Item>
    )
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <Title level={3} style={{ margin: 0 }}>
          <TeamOutlined /> 学习小组
        </Title>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => navigate('/study-groups/create')}>
          创建小组
        </Button>
      </div>
      
      <Spin spinning={loading}>
        <Tabs defaultActiveKey="all">
          <TabPane tab="所有小组" key="all">
            {allGroups.length > 0 ? (
              <List
                grid={{ gutter: 16, column: 1, md: 2, lg: 3 }}
                dataSource={allGroups}
                renderItem={(group) => renderGroupCard(group)}
              />
            ) : (
              <Empty description="暂无学习小组">
                <Button type="primary" icon={<PlusOutlined />} onClick={() => navigate('/study-groups/create')}>
                  创建第一个小组
                </Button>
              </Empty>
            )}
          </TabPane>
          <TabPane tab="我的小组" key="my">
            {myGroups.length > 0 ? (
              <List
                grid={{ gutter: 16, column: 1, md: 2, lg: 3 }}
                dataSource={myGroups}
                renderItem={(group) => renderGroupCard(group)}
              />
            ) : (
              <Empty description="暂无加入的小组">
                <Button type="primary" icon={<LoginOutlined />} onClick={() => {}}>
                  去加入小组
                </Button>
              </Empty>
            )}
          </TabPane>
        </Tabs>
      </Spin>
    </div>
  )
}
