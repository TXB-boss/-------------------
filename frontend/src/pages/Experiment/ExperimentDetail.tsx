import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Card, Button, Tag, Typography, Spin, message, Form, Input, Space, Divider, Alert, Descriptions, List } from 'antd'
import { ArrowLeftOutlined, PlayCircleOutlined, SaveOutlined, FileTextOutlined } from '@ant-design/icons'
import { experimentApi } from '../../api'

const { Title, Text, Paragraph } = Typography
const { TextArea } = Input

// 格式化文本，保留换行和缩进
const formatText = (text: string) => {
  if (!text) return null
  return text.split('\n').map((line, index) => (
    <div key={index} style={{ marginBottom: 4 }}>
      {line || <br />}
    </div>
  ))
}

const statusColors: Record<number, string> = {
  0: 'default',
  1: 'blue',
  2: 'purple',
  3: 'green'
}

const statusLabels: Record<number, string> = {
  0: '未开始',
  1: '进行中',
  2: '已提交',
  3: '已批改'
}

export default function ExperimentDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [experiment, setExperiment] = useState<any>(null)
  const [task, setTask] = useState<any>(null)
  const [form] = Form.useForm()

  useEffect(() => {
    if (id) {
      loadExperiment()
    }
  }, [id])

  const loadExperiment = async () => {
    try {
      setLoading(true)
      const res: any = await experimentApi.getExperimentDetail(Number(id))
      if (res.code === 200) {
        setExperiment(res.data)
        if (res.data.taskId) {
          loadTask()
        }
      }
    } catch (error) {
      console.error('Failed to load experiment:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadTask = async () => {
    try {
      const res: any = await experimentApi.getExperimentTask(Number(id))
      if (res.code === 200) {
        setTask(res.data)
        if (res.data.reportContent) {
          form.setFieldsValue({ reportContent: res.data.reportContent })
        }
      }
    } catch (error) {
      console.error('Failed to load task:', error)
    }
  }

  const handleStartExperiment = async () => {
    try {
      const res: any = await experimentApi.startExperiment(Number(id))
      if (res.code === 200) {
        message.success('实验已开始')
        loadExperiment()
      }
    } catch (error) {
      message.error('开始实验失败')
    }
  }

  const handleSubmitReport = async (values: any) => {
    if (!task) {
      message.error('请先开始实验')
      return
    }
    try {
      const res: any = await experimentApi.submitReport(task.id, {
        reportUrl: values.reportUrl,
        reportContent: values.reportContent
      })
      if (res.code === 200) {
        message.success('提交成功')
        loadExperiment()
      }
    } catch (error) {
      message.error('提交失败')
    }
  }

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: 50 }}>
        <Spin size="large" />
      </div>
    )
  }

  if (!experiment) {
    return <div>实验不存在</div>
  }

  return (
    <div style={{ maxWidth: 1000, margin: '0 auto' }}>
      <Button icon={<ArrowLeftOutlined />} onClick={() => navigate(-1)} style={{ marginBottom: 16 }}>
        返回列表
      </Button>

      <Card>
        <Title level={2} style={{ marginBottom: 16 }}>{experiment.name}</Title>
        
        <Descriptions column={2} bordered style={{ marginBottom: 24 }}>
          <Descriptions.Item label="状态">
            {task ? (
              <Tag color={statusColors[task.status]}>{statusLabels[task.status]}</Tag>
            ) : (
              <Tag color="default">未开始</Tag>
            )}
          </Descriptions.Item>
          <Descriptions.Item label="满分">{experiment.totalScore} 分</Descriptions.Item>
          {experiment.startTime && (
            <Descriptions.Item label="开始时间">
              {new Date(experiment.startTime).toLocaleString()}
            </Descriptions.Item>
          )}
          {experiment.endTime && (
            <Descriptions.Item label="截止时间">
              <span style={{ color: '#faad14' }}>{new Date(experiment.endTime).toLocaleString()}</span>
            </Descriptions.Item>
          )}
        </Descriptions>

        {task?.score !== null && task?.score !== undefined && (
          <Alert
            message={`得分: ${task.score} / ${experiment.totalScore}`}
            description={
              <div>
                <div>评语: {task.comment || '暂无评语'}</div>
                {task.gradeTime && (
                  <div style={{ marginTop: 4, fontSize: 12, color: '#999' }}>
                    批改时间: {new Date(task.gradeTime).toLocaleString()}
                  </div>
                )}
              </div>
            }
            type="success"
            showIcon
            style={{ marginBottom: 24 }}
          />
        )}

        <Card type="inner" title={<><FileTextOutlined /> 实验描述</>} style={{ marginBottom: 16 }}>
          <div style={{ lineHeight: 1.8 }}>
            {formatText(experiment.description)}
          </div>
        </Card>

        {experiment.purpose && (
          <Card type="inner" title="实验目的" style={{ marginBottom: 16 }}>
            <div style={{ lineHeight: 1.8 }}>
              {formatText(experiment.purpose)}
            </div>
          </Card>
        )}

        {experiment.environment && (
          <Card type="inner" title="实验环境" style={{ marginBottom: 16 }}>
            <div style={{ lineHeight: 1.8 }}>
              {formatText(experiment.environment)}
            </div>
          </Card>
        )}

        {experiment.steps && (
          <Card type="inner" title="实验步骤" style={{ marginBottom: 16 }}>
            <div style={{ lineHeight: 1.8 }}>
              {formatText(experiment.steps)}
            </div>
          </Card>
        )}

        {experiment.requirement && (
          <Card type="inner" title="实验要求" style={{ marginBottom: 16 }}>
            <div style={{ lineHeight: 1.8 }}>
              {formatText(experiment.requirement)}
            </div>
          </Card>
        )}

        {experiment.templateUrl && (
          <Card type="inner" title="实验模板" style={{ marginBottom: 24 }}>
            <Button type="primary" href={experiment.templateUrl} target="_blank">
              下载实验模板
            </Button>
          </Card>
        )}

        <Divider style={{ marginTop: 32 }}>实验操作</Divider>

        {!task ? (
          <div style={{ textAlign: 'center', padding: 32 }}>
            <Button
              type="primary"
              size="large"
              icon={<PlayCircleOutlined />}
              onClick={handleStartExperiment}
              style={{ minWidth: 200, height: 50, fontSize: 16 }}
            >
              开始实验
            </Button>
          </div>
        ) : task.status === 1 ? (
          <Card title="提交实验报告">
            <Form
              form={form}
              onFinish={handleSubmitReport}
              layout="vertical"
            >
              <Form.Item
                name="reportUrl"
                label="报告文件链接（可选）"
                help="如果您有上传的报告文件，请在此填写链接"
              >
                <Input placeholder="https://example.com/report.pdf" />
              </Form.Item>
              <Form.Item
                name="reportContent"
                label="报告内容"
                rules={[{ required: true, message: '请填写实验报告内容' }]}
              >
                <TextArea
                  rows={12}
                  placeholder="请在此详细填写您的实验报告内容，包括实验过程、结果分析等..."
                  showCount
                />
              </Form.Item>
              <Form.Item style={{ textAlign: 'center' }}>
                <Button type="primary" size="large" htmlType="submit" icon={<SaveOutlined />}>
                  提交报告
                </Button>
              </Form.Item>
            </Form>
          </Card>
        ) : (
          <Card title="已提交的实验报告">
            {task.submitTime && (
              <div style={{ marginBottom: 16, color: '#666' }}>
                提交时间: {new Date(task.submitTime).toLocaleString()}
              </div>
            )}
            {task.reportUrl && (
              <div style={{ marginBottom: 16 }}>
                <Text strong>报告文件: </Text>
                <Button type="link" href={task.reportUrl} target="_blank">
                  点击查看
                </Button>
              </div>
            )}
            {task.reportContent && (
              <div>
                <Text strong>报告内容: </Text>
                <div style={{ 
                  marginTop: 12, 
                  padding: 20, 
                  backgroundColor: '#fafafa', 
                  borderRadius: 8,
                  border: '1px solid #e8e8e8',
                  lineHeight: 1.8
                }}>
                  {formatText(task.reportContent)}
                </div>
              </div>
            )}
          </Card>
        )}
      </Card>
    </div>
  )
}
