import { Card, List, Tag, Button, Space, Select, message, Empty, Spin, Pagination } from 'antd'
import { ClockCircleOutlined, FileTextOutlined, CheckCircleOutlined } from '@ant-design/icons'
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { homeworkApi } from '../../api'

const { Option } = Select

export default function HomeworkList() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [homeworks, setHomeworks] = useState<any[]>([])
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 })
  const [filterStatus, setFilterStatus] = useState<number | undefined>()

  const loadHomeworks = async (page = 1, pageSize = 10) => {
    setLoading(true)
    try {
      const res: any = await homeworkApi.getMyHomeworks({ page, size: pageSize, status: filterStatus })
      if (res.code === 200) {
        setHomeworks(res.data.records || [])
        setPagination({
          current: res.data.current,
          pageSize: res.data.size,
          total: res.data.total
        })
      }
    } catch (error) {
      message.error('加载作业列表失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadHomeworks()
  }, [filterStatus])

  const getHomeworkStatusTag = (status: number) => {
    switch (status) {
      case 0:
        return <Tag color="default">未开始</Tag>
      case 1:
        return <Tag color="processing">进行中</Tag>
      case 2:
        return <Tag color="error">已截止</Tag>
      default:
        return <Tag>未知</Tag>
    }
  }

  const getSubmissionStatusTag = (status: number) => {
    switch (status) {
      case 0:
        return <Tag color="warning">草稿</Tag>
      case 1:
        return <Tag color="processing">已提交</Tag>
      case 2:
        return <Tag color="success">已批阅</Tag>
      case 3:
        return <Tag color="error">已退回</Tag>
      default:
        return <Tag color="default">未作答</Tag>
    }
  }

  const getButtonText = (homework: any) => {
    const now = new Date()
    const startTime = new Date(homework.startTime)
    const endTime = new Date(homework.endTime)
    
    if (homework.submissionStatus === 1 || homework.submissionStatus === 2) {
      return '查看结果'
    }
    
    if (now < startTime) {
      return '未开始'
    }
    
    if (now > endTime) {
      return '已过期'
    }
    
    return homework.submissionStatus === 0 ? '继续作答' : '开始作答'
  }

  const isButtonDisabled = (homework: any) => {
    const now = new Date()
    const startTime = new Date(homework.startTime)
    const endTime = new Date(homework.endTime)
    
    if (homework.submissionStatus === 1 || homework.submissionStatus === 2) {
      return false
    }
    
    if (now < startTime || now > endTime) {
      return true
    }
    
    return false
  }

  const handleViewDetail = (homework: any) => {
    const now = new Date()
    const startTime = new Date(homework.startTime)
    const endTime = new Date(homework.endTime)
    
    // 检查是否已提交
    if (homework.submissionStatus === 1 || homework.submissionStatus === 2) {
      navigate(`/homework/${homework.id}/result`)
      return
    }
    
    // 检查是否在答题时间内
    if (now < startTime) {
      message.warning('作业还未开始，无法作答')
      return
    }
    
    if (now > endTime) {
      message.warning('作业已过期，无法作答')
      navigate(`/homework/${homework.id}`)
      return
    }
    
    navigate(`/homework/${homework.id}/do`)
  }

  return (
    <div>
      <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>我的作业</h2>
        <Select
          style={{ width: 150 }}
          placeholder="筛选状态"
          value={filterStatus}
          onChange={setFilterStatus}
        >
          <Option value={undefined}>全部作业</Option>
          <Option value={1}>进行中</Option>
          <Option value={2}>已截止</Option>
        </Select>
      </div>

      <Spin spinning={loading}>
        {homeworks.length > 0 ? (
          <>
            <List
              dataSource={homeworks}
              renderItem={(item) => (
                <List.Item>
                  <Card
                    hoverable
                    style={{ width: '100%' }}
                    onClick={() => handleViewDetail(item)}
                    actions={[
                      <Button 
                        type="primary" 
                        onClick={(e) => { e.stopPropagation(); handleViewDetail(item) }}
                        disabled={isButtonDisabled(item)}
                      >
                        {getButtonText(item)}
                      </Button>
                    ]}
                  >
                    <Card.Meta
                      avatar={<FileTextOutlined style={{ fontSize: 32, color: '#1890ff' }} />}
                      title={
                        <Space>
                          {item.title}
                          {getHomeworkStatusTag(item.homeworkStatus)}
                          {getSubmissionStatusTag(item.submissionStatus)}
                        </Space>
                      }
                      description={
                        <div>
                          <p style={{ marginBottom: 8 }}>{item.description}</p>
                          <Space size="middle">
                            <span><ClockCircleOutlined /> 总分：{item.totalScore}分</span>
                            <span><ClockCircleOutlined /> 截止时间：{item.endTime}</span>
                            {item.myScore !== null && (
                              <span><CheckCircleOutlined /> 得分：{item.myScore}分</span>
                            )}
                          </Space>
                        </div>
                      }
                    />
                  </Card>
                </List.Item>
              )}
            />
            <div style={{ marginTop: 24, textAlign: 'center' }}>
              <Pagination
                current={pagination.current}
                pageSize={pagination.pageSize}
                total={pagination.total}
                onChange={(page, pageSize) => loadHomeworks(page, pageSize)}
              />
            </div>
          </>
        ) : (
          <Empty description="暂无作业" />
        )}
      </Spin>
    </div>
  )
}
