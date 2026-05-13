import { Card, List, Tag, Button, Space, Select, message, Empty, Spin, Pagination } from 'antd'
import { ClockCircleOutlined, CheckCircleOutlined, TrophyOutlined } from '@ant-design/icons'
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { examApi } from '../../api'

const { Option } = Select

export default function ExamList() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [exams, setExams] = useState<any[]>([])
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 })
  const [filterStatus, setFilterStatus] = useState<string | undefined>()

  const loadExams = async (page = 1, pageSize = 10) => {
    setLoading(true)
    try {
      const res: any = await examApi.getMyExams({ page, size: pageSize, status: filterStatus && filterStatus !== '' ? Number(filterStatus) : undefined })
      if (res.code === 200) {
        setExams(res.data.records || [])
        setPagination({
          current: res.data.current,
          pageSize: res.data.size,
          total: res.data.total
        })
      }
    } catch (error) {
      message.error('加载考试列表失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadExams()
  }, [filterStatus])

  const getExamStatusTag = (status: number) => {
    switch (status) {
      case 0:
        return <Tag color="default">未开始</Tag>
      case 1:
        return <Tag color="processing">进行中</Tag>
      case 2:
        return <Tag color="error">已结束</Tag>
      case 3:
        return <Tag color="success">已阅卷</Tag>
      default:
        return <Tag>未知</Tag>
    }
  }

  const getRecordStatusTag = (status: number) => {
    switch (status) {
      case 0:
        return <Tag color="default">未参加</Tag>
      case 1:
        return <Tag color="processing">进行中</Tag>
      case 2:
        return <Tag color="success">已提交</Tag>
      case 3:
        return <Tag color="success">已阅卷</Tag>
      default:
        return <Tag color="default">未参加</Tag>
    }
  }

  const getExamTypeTag = (type: number) => {
    switch (type) {
      case 1:
        return <Tag color="blue">测验</Tag>
      case 2:
        return <Tag color="orange">期中考试</Tag>
      case 3:
        return <Tag color="red">期末考试</Tag>
      case 4:
        return <Tag color="purple">模拟考试</Tag>
      default:
        return <Tag>未知</Tag>
    }
  }

  const handleViewDetail = (exam: any) => {
    if (exam.recordStatus >= 2) {
      navigate(`/exams/${exam.id}/result`)
    } else if (exam.examStatus === 1) {
      navigate(`/exams/${exam.id}/do`)
    } else {
      navigate(`/exams/${exam.id}`)
    }
  }

  return (
    <div>
      <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>我的考试</h2>
        <Select
          style={{ width: 150 }}
          placeholder="筛选状态"
          value={filterStatus}
          onChange={setFilterStatus}
        >
          <Option value="">全部考试</Option>
          <Option value="0">未开始</Option>
          <Option value="1">进行中</Option>
          <Option value="2">已结束</Option>
          <Option value="3">已阅卷</Option>
        </Select>
      </div>

      <Spin spinning={loading}>
        {exams.length > 0 ? (
          <>
            <List
              dataSource={exams}
              renderItem={(item) => (
                <List.Item>
                  <Card
                    hoverable
                    style={{ width: '100%' }}
                    onClick={() => handleViewDetail(item)}
                    actions={[
                      <Button type="primary" onClick={(e) => { e.stopPropagation(); handleViewDetail(item) }}>
                        {item.recordStatus >= 2 ? '查看结果' : item.examStatus === 1 ? '开始考试' : '查看详情'}
                      </Button>
                    ]}
                  >
                    <Card.Meta
                      avatar={<TrophyOutlined style={{ fontSize: 32, color: '#faad14' }} />}
                      title={
                        <Space>
                          {item.name}
                          {getExamTypeTag(item.type)}
                          {getExamStatusTag(item.examStatus)}
                          {getRecordStatusTag(item.recordStatus)}
                        </Space>
                      }
                      description={
                        <div>
                          <p style={{ marginBottom: 8 }}>{item.description}</p>
                          <Space size="middle">
                            <span><ClockCircleOutlined /> 总分：{item.totalScore}分</span>
                            <span><ClockCircleOutlined /> 及格分：{item.passScore}分</span>
                            <span><ClockCircleOutlined /> 时长：{item.duration}分钟</span>
                            <span><ClockCircleOutlined /> 开始时间：{item.startTime}</span>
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
                onChange={(page, pageSize) => loadExams(page, pageSize)}
              />
            </div>
          </>
        ) : (
          <Empty description="暂无考试" />
        )}
      </Spin>
    </div>
  )
}
