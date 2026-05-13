import { Card, Descriptions, Button, message, Spin } from 'antd'
import { ArrowLeftOutlined, EditOutlined } from '@ant-design/icons'
import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { homeworkApi } from '../../api'

export default function HomeworkDetail() {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const [loading, setLoading] = useState(false)
  const [homework, setHomework] = useState<any>(null)

  const loadHomework = async () => {
    if (!id) return
    setLoading(true)
    try {
      const res: any = await homeworkApi.getHomeworkDetail(Number(id))
      if (res.code === 200) {
        setHomework(res.data)
      }
    } catch (error) {
      message.error('加载作业详情失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadHomework()
  }, [id])

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <Button icon={<ArrowLeftOutlined />} onClick={() => navigate(-1)}>
          返回
        </Button>
      </div>

      <Spin spinning={loading}>
        {homework && (
          <Card title={homework.title}>
            <Descriptions column={1}>
              <Descriptions.Item label="作业描述">{homework.description}</Descriptions.Item>
              <Descriptions.Item label="作业内容">{homework.content}</Descriptions.Item>
              <Descriptions.Item label="总分">{homework.totalScore}分</Descriptions.Item>
              <Descriptions.Item label="及格分">{homework.passScore}分</Descriptions.Item>
              <Descriptions.Item label="开始时间">{homework.startTime}</Descriptions.Item>
              <Descriptions.Item label="截止时间">{homework.endTime}</Descriptions.Item>
              <Descriptions.Item label="允许逾期提交">{homework.allowLate === 1 ? '是' : '否'}</Descriptions.Item>
            </Descriptions>
            <div style={{ marginTop: 24 }}>
              <Button
                type="primary"
                icon={<EditOutlined />}
                onClick={() => navigate(`/homework/${id}/do`)}
              >
                开始作答
              </Button>
            </div>
          </Card>
        )}
      </Spin>
    </div>
  )
}
