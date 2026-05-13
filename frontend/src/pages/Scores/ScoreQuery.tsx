import { Card, List, Tag, Tabs, Empty, Spin, Pagination, Progress, message } from 'antd'
import { TrophyOutlined, FileTextOutlined, ExperimentOutlined, AuditOutlined } from '@ant-design/icons'
import { useState, useEffect } from 'react'
import { scoreApi } from '../../api'

const typeConfig = {
  course: { key: 'course', label: '课程成绩', icon: <TrophyOutlined />, api: scoreApi.getCourseScores },
  homework: { key: 'homework', label: '作业成绩', icon: <FileTextOutlined />, api: scoreApi.getHomeworkScores },
  exam: { key: 'exam', label: '考试成绩', icon: <AuditOutlined />, api: scoreApi.getExamScores },
  experiment: { key: 'experiment', label: '实验成绩', icon: <ExperimentOutlined />, api: scoreApi.getExperimentScores },
  training: { key: 'training', label: '实训成绩', icon: <TrophyOutlined />, api: scoreApi.getTrainingScores }
}

export default function ScoreQuery() {
  const [activeTab, setActiveTab] = useState('course')
  const [loading, setLoading] = useState(false)
  const [scores, setScores] = useState<any[]>([])
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 })

  const loadScores = async (type: string, page = 1, pageSize = 10) => {
    setLoading(true)
    try {
      const config = typeConfig[type as keyof typeof typeConfig]
      const res: any = await config.api({ page, size: pageSize })
      if (res.code === 200) {
        setScores(res.data.records || [])
        setPagination({
          current: res.data.current,
          pageSize: res.data.size,
          total: res.data.total
        })
      }
    } catch (error) {
      message.error('加载成绩列表失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadScores(activeTab)
  }, [activeTab])

  const getScoreColor = (score: number, total: number) => {
    const ratio = score / total
    if (ratio >= 0.9) return '#52c41a'
    if (ratio >= 0.8) return '#1890ff'
    if (ratio >= 0.6) return '#faad14'
    return '#f5222d'
  }

  const getScoreTag = (score: number, total: number) => {
    const ratio = score / total
    if (ratio >= 0.9) return <Tag color="success">优秀</Tag>
    if (ratio >= 0.8) return <Tag color="blue">良好</Tag>
    if (ratio >= 0.6) return <Tag color="warning">及格</Tag>
    return <Tag color="error">不及格</Tag>
  }

  const tabItems = Object.values(typeConfig).map(config => ({
    key: config.key,
    label: <span>{config.icon} {config.label}</span>,
    children: (
      <Spin spinning={loading}>
        {scores.length > 0 ? (
          <>
            <List
              dataSource={scores}
              renderItem={(item) => (
                <List.Item>
                  <Card hoverable style={{ width: '100%' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ marginBottom: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
                          <h3 style={{ margin: 0 }}>{item.relationName || '未命名'}</h3>
                          {getScoreTag(item.score, item.totalScore)}
                          {item.rank && <Tag color="purple">排名：{item.rank}</Tag>}
                        </div>
                        <p style={{ margin: '4px 0', color: '#666' }}>
                          {item.semester ? `学期：${item.semester}` : ''}
                        </p>
                        {item.comment && <p style={{ margin: '4px 0', color: '#888' }}>{item.comment}</p>}
                      </div>
                      <div style={{ textAlign: 'right', minWidth: 150 }}>
                        <div style={{ fontSize: 24, fontWeight: 'bold', color: getScoreColor(item.score, item.totalScore) }}>
                          {item.score}
                          <span style={{ fontSize: 14, fontWeight: 'normal', color: '#999' }}>/{item.totalScore}</span>
                        </div>
                        <Progress
                          percent={Math.round((item.score / item.totalScore) * 100)}
                          strokeColor={getScoreColor(item.score, item.totalScore)}
                          showInfo={false}
                          style={{ marginTop: 8, width: 120 }}
                        />
                      </div>
                    </div>
                  </Card>
                </List.Item>
              )}
            />
            <div style={{ marginTop: 24, textAlign: 'center' }}>
              <Pagination
                current={pagination.current}
                pageSize={pagination.pageSize}
                total={pagination.total}
                onChange={(page, pageSize) => loadScores(activeTab, page, pageSize)}
              />
            </div>
          </>
        ) : (
          <Empty description="暂无成绩记录" />
        )}
      </Spin>
    )
  }))

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h2>成绩查询</h2>
      </div>

      <Tabs activeKey={activeTab} onChange={setActiveTab} items={tabItems} />
    </div>
  )
}
