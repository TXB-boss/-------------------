import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Card, Typography, Spin, Button, Space, Timeline, Tag, Progress, Divider, Steps, Empty, Modal, Form, Input, Select, message, Row, Col } from 'antd'
import { ArrowLeftOutlined, EditOutlined, CheckCircleOutlined, CalendarOutlined, ClockCircleOutlined, BookOutlined, BulbOutlined, FileTextOutlined, ReloadOutlined } from '@ant-design/icons'
import { learningPathApi } from '../../api'

const { Title, Text, Paragraph } = Typography
const { Step } = Steps
const { TextArea } = Input
const { Option } = Select

export default function PathViewer() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [path, setPath] = useState<any>(null)
  const [nodes, setNodes] = useState<any[]>([])
  const [progressList, setProgressList] = useState<any[]>([])
  const [completeModalVisible, setCompleteModalVisible] = useState(false)
  const [selectedNode, setSelectedNode] = useState<any>(null)
  const [form] = Form.useForm()

  useEffect(() => {
    if (id) {
      loadData()
    }
  }, [id])

  const loadData = async () => {
    try {
      setLoading(true)
      const [pathRes, nodesRes, progressRes] = await Promise.all([
        learningPathApi.getPath(Number(id)),
        learningPathApi.getPathNodes(Number(id)),
        learningPathApi.getPathProgress(Number(id))
      ])
      if (pathRes.code === 200) setPath(pathRes.data)
      if (nodesRes.code === 200) setNodes(nodesRes.data || [])
      if (progressRes.code === 200) setProgressList(progressRes.data || [])
    } catch (error) {
      console.error('Failed to load data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleComplete = (node: any) => {
    setSelectedNode(node)
    setCompleteModalVisible(true)
  }

  const onCompleteSubmit = async (values: any) => {
    try {
      await learningPathApi.completeNode(Number(id), {
        nodeId: selectedNode.id,
        ...values
      })
      message.success('学习节点已完成！')
      setCompleteModalVisible(false)
      loadData()
    } catch (error) {
      message.error('操作失败')
    }
  }

  const getNodeStatus = (nodeId: number) => {
    const progress = progressList.find(p => p.nodeId === nodeId)
    return progress?.status || 0
  }

  const statusColors: Record<number, string> = {
    0: 'default',
    1: 'blue',
    2: 'green',
    3: 'orange'
  }

  const statusLabels: Record<number, string> = {
    0: '未开始',
    1: '进行中',
    2: '已完成',
    3: '已跳过'
  }

  const nodeTypeIcons: Record<string, any> = {
    chapter: <BookOutlined />,
    section: <BookOutlined />,
    knowledge_point: <BulbOutlined />,
    exercise: <FileTextOutlined />,
    review: <ReloadOutlined />
  }

  const nodeTypeLabels: Record<string, string> = {
    chapter: '章节',
    section: '小节',
    knowledge_point: '知识点',
    exercise: '练习',
    review: '复习'
  }

  if (loading) {
    return <Spin spinning style={{ display: 'flex', justifyContent: 'center', padding: '48px' }} />
  }

  if (!path) {
    return <Empty description="学习路径不存在" />
  }

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <Button type="text" icon={<ArrowLeftOutlined />} onClick={() => navigate('/learning-path')}>
          返回
        </Button>
      </div>

      <Card
        title={
          <Space>
            <Title level={3} style={{ margin: 0 }}>{path.title}</Title>
            <Tag color={statusColors[path.status]}>{statusLabels[path.status]}</Tag>
          </Space>
        }
        extra={
          <Space>
            <Button type="default" icon={<EditOutlined />}>调整路径</Button>
          </Space>
        }
        style={{ marginBottom: 16 }}
      >
        <Paragraph type="secondary">{path.description}</Paragraph>
        <Divider />
        <Row gutter={16}>
          <Col span={8}>
            <div style={{ textAlign: 'center' }}>
              <Title level={4}>{path.completedNodes}/{path.totalNodes}</Title>
              <Text type="secondary">已完成节点</Text>
            </div>
          </Col>
          <Col span={8}>
            <div style={{ textAlign: 'center' }}>
              <Title level={4}>{path.totalNodes > 0 ? Math.round((path.completedNodes / path.totalNodes) * 100) : 0}%</Title>
              <Text type="secondary">完成进度</Text>
            </div>
          </Col>
          <Col span={8}>
            <div style={{ textAlign: 'center' }}>
              <Space>
                <CalendarOutlined />
                <Text type="secondary">{path.startDate} ~ {path.endDate}</Text>
              </Space>
            </div>
          </Col>
        </Row>
      </Card>

      <Card title="学习路径">
        {nodes.length > 0 ? (
          <Steps
            direction="vertical"
            current={-1}
            items={nodes.map((node, index) => ({
              title: (
                <Space>
                  {nodeTypeIcons[node.nodeType]}
                  <Text strong>{node.title}</Text>
                  {node.isKeyPoint && <Tag color="red">重点</Tag>}
                  <Tag color={statusColors[getNodeStatus(node.id)]}>{statusLabels[getNodeStatus(node.id)]}</Tag>
                </Space>
              ),
              description: (
                <div>
                  <Paragraph type="secondary" style={{ marginBottom: 8 }}>
                    {node.description}
                  </Paragraph>
                  <Space style={{ marginBottom: 8 }}>
                    <Tag color="blue">{nodeTypeLabels[node.nodeType]}</Tag>
                    <Tag color="orange">难度: {'★'.repeat(node.difficulty)}</Tag>
                    <Tag color="purple">预计 {node.estimatedDuration} 分钟</Tag>
                  </Space>
                  {node.plannedDate && (
                    <Text type="secondary" style={{ display: 'block', marginBottom: 8 }}>
                      <CalendarOutlined /> {node.plannedDate}
                    </Text>
                  )}
                  {getNodeStatus(node.id) !== 2 && (
                    <Button type="primary" size="small" onClick={() => handleComplete(node)}>
                      <CheckCircleOutlined /> 标记完成
                    </Button>
                  )}
                </div>
              ),
              status: getNodeStatus(node.id) === 2 ? 'finish' : getNodeStatus(node.id) === 1 ? 'process' : 'wait'
            }))}
          />
        ) : (
          <Empty description="暂无学习节点" />
        )}
      </Card>

      <Modal
        title="完成学习节点"
        open={completeModalVisible}
        onCancel={() => setCompleteModalVisible(false)}
        footer={null}
      >
        {selectedNode && (
          <Form form={form} layout="vertical" onFinish={onCompleteSubmit} initialValues={{ masteryLevel: 3 }}>
            <Divider />
            <Title level={5}>{selectedNode.title}</Title>
            <Paragraph type="secondary">{selectedNode.description}</Paragraph>
            <Divider />
            
            <Form.Item
              name="masteryLevel"
              label="掌握程度"
              rules={[{ required: true, message: '请选择掌握程度' }]}
            >
              <Select>
                <Option value={1}>了解</Option>
                <Option value={2}>理解</Option>
                <Option value={3}>掌握</Option>
                <Option value={4}>精通</Option>
              </Select>
            </Form.Item>

            <Form.Item
              name="notes"
              label="学习笔记"
            >
              <TextArea rows={4} placeholder="记录你的学习心得或疑问" />
            </Form.Item>

            <Form.Item
              name="actualDuration"
              label="实际学习时长(分钟)"
            >
              <Input type="number" placeholder="例如：30" />
            </Form.Item>

            <Divider />
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <Button onClick={() => setCompleteModalVisible(false)}>取消</Button>
              <Button type="primary" htmlType="submit">确认完成</Button>
            </div>
          </Form>
        )}
      </Modal>
    </div>
  )
}
