import { Card, Descriptions, Button, Space, message, Spin } from 'antd'
import { ArrowLeftOutlined, ClockCircleOutlined, TrophyOutlined } from '@ant-design/icons'
import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { examApi } from '../../api'

export default function ExamDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [exam, setExam] = useState<any>(null)

  const loadExamDetail = async () => {
    setLoading(true)
    try {
      const res: any = await examApi.getExamDetail(Number(id))
      if (res.code === 200) {
        setExam(res.data)
      }
    } catch (error) {
      message.error('加载考试详情失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadExamDetail()
  }, [id])

  const getExamTypeText = (type: number) => {
    switch (type) {
      case 1:
        return '测验'
      case 2:
        return '期中考试'
      case 3:
        return '期末考试'
      case 4:
        return '模拟考试'
      default:
        return '未知'
    }
  }

  const canEnterExam = () => {
    if (!exam) return false
    const now = new Date()
    const startTime = new Date(exam.startTime)
    const endTime = new Date(exam.endTime)
    return now >= startTime && now <= endTime && (exam.record?.status || 0) < 2
  }

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/exams')}>
          返回
        </Button>
      </div>

      <Spin spinning={loading}>
        {exam && (
          <Card
            title={
              <Space>
                <TrophyOutlined />
                {exam.name}
              </Space>
            }
          >
            <Descriptions column={2}>
              <Descriptions.Item label="考试类型">{getExamTypeText(exam.type)}</Descriptions.Item>
              <Descriptions.Item label="总分">{exam.totalScore}分</Descriptions.Item>
              <Descriptions.Item label="及格分">{exam.passScore}分</Descriptions.Item>
              <Descriptions.Item label="考试时长">{exam.duration}分钟</Descriptions.Item>
              <Descriptions.Item label="开始时间">
                <Space>
                  <ClockCircleOutlined />
                  {exam.startTime}
                </Space>
              </Descriptions.Item>
              <Descriptions.Item label="结束时间">
                <Space>
                  <ClockCircleOutlined />
                  {exam.endTime}
                </Space>
              </Descriptions.Item>
              <Descriptions.Item label="切屏限制" span={2}>
                允许切屏 {exam.allowCheatScreenCount} 次
              </Descriptions.Item>
              <Descriptions.Item label="考试说明" span={2}>
                {exam.description}
              </Descriptions.Item>
            </Descriptions>

            <div style={{ marginTop: 24, textAlign: 'center' }}>
              <Space>
                <Button onClick={() => navigate('/exams')}>返回列表</Button>
                {canEnterExam() && (
                  <Button type="primary" onClick={() => navigate(`/exams/${id}/do`)}>
                    开始考试
                  </Button>
                )}
                {exam.record?.status >= 2 && (
                  <Button type="primary" onClick={() => navigate(`/exams/${id}/result`)}>
                    查看结果
                  </Button>
                )}
              </Space>
            </div>
          </Card>
        )}
      </Spin>
    </div>
  )
}
