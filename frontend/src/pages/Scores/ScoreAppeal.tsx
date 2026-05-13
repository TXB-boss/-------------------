import { Card, Form, Input, Select, Button, List, Tag, Modal, message, Spin, Empty, Upload, Space, Popconfirm } from 'antd'
import { PlusOutlined, UploadOutlined, CheckCircleOutlined, CloseCircleOutlined, ClockCircleOutlined, FileTextOutlined, PaperClipOutlined, DeleteOutlined } from '@ant-design/icons'
import { useState, useEffect } from 'react'
import { scoreApi } from '../../api'
import type { UploadProps, UploadFile } from 'antd'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api'

const { TextArea } = Input
const { Option } = Select

export default function ScoreAppeal() {
  const [loading, setLoading] = useState(false)
  const [appeals, setAppeals] = useState<any[]>([])
  const [isModalVisible, setIsModalVisible] = useState(false)
  const [form] = Form.useForm()
  const [scores, setScores] = useState<any[]>([])
  const [selectedType, setSelectedType] = useState<number | null>(null)
  const [fileList, setFileList] = useState<UploadFile[]>([])
  const [evidenceUrl, setEvidenceUrl] = useState<string>('')

  const loadAppeals = async () => {
    setLoading(true)
    try {
      const res: any = await scoreApi.getMyAppeals({ page: 1, size: 50 })
      if (res.code === 200) {
        setAppeals(res.data.records || [])
      }
    } catch (error) {
      message.error('加载申诉记录失败')
    } finally {
      setLoading(false)
    }
  }

  const loadScores = async (type: number) => {
    try {
      let res: any
      switch (type) {
        case 1:
          res = await scoreApi.getHomeworkScores({ page: 1, size: 100 })
          break
        case 2:
          res = await scoreApi.getExamScores({ page: 1, size: 100 })
          break
        case 3:
          res = await scoreApi.getExperimentScores({ page: 1, size: 100 })
          break
        case 4:
          res = await scoreApi.getTrainingScores({ page: 1, size: 100 })
          break
        case 5:
          res = await scoreApi.getCourseScores({ page: 1, size: 100 })
          break
        default:
          return
      }
      if (res.code === 200) {
        setScores(res.data.records || [])
      }
    } catch (error) {
      message.error('加载成绩列表失败')
    }
  }

  useEffect(() => {
    loadAppeals()
  }, [])

  const getStatusTag = (status: number) => {
    switch (status) {
      case 0: return <Tag color="warning" icon={<ClockCircleOutlined />}>待处理</Tag>
      case 1: return <Tag color="processing" icon={<ClockCircleOutlined />}>处理中</Tag>
      case 2: return <Tag color="success" icon={<CheckCircleOutlined />}>已解决</Tag>
      case 3: return <Tag color="error" icon={<CloseCircleOutlined />}>已驳回</Tag>
      default: return <Tag>未知</Tag>
    }
  }

  const getTypeText = (type: number) => {
    const typeMap = { 1: '作业', 2: '考试', 3: '实验', 4: '实训', 5: '课程' }
    return typeMap[type as keyof typeof typeMap] || '未知'
  }

  const getFullUrl = (url: string) => {
    if (!url) return ''
    // 如果已经是完整的 URL，直接返回
    if (url.startsWith('http://') || url.startsWith('https://')) {
      return url
    }
    // 否则拼接完整的后端 URL
    if (url.startsWith('/')) {
      return API_BASE_URL.replace(/\/api$/, '') + url
    }
    return API_BASE_URL.replace(/\/api$/, '') + '/' + url
  }

  const canCancel = (status: number) => {
    return status === 0 || status === 1
  }

  const handleCancelAppeal = async (id: number) => {
    try {
      const res: any = await scoreApi.cancelAppeal(id)
      if (res.code === 200) {
        message.success('撤销申诉成功')
        loadAppeals()
      } else {
        message.error(res.message || '撤销申诉失败')
      }
    } catch (error) {
      message.error('撤销申诉失败')
    }
  }

  const handleTypeChange = (value: number) => {
    setSelectedType(value)
    form.setFieldValue('scoreId', undefined)
    loadScores(value)
  }

  const handleSubmit = async (values: any) => {
    try {
      const submitData = {
        ...values,
        evidenceUrl: evidenceUrl || undefined
      }
      const res: any = await scoreApi.submitAppeal(submitData)
      if (res.code === 200) {
        message.success('申诉提交成功')
        setIsModalVisible(false)
        form.resetFields()
        setFileList([])
        setEvidenceUrl('')
        setSelectedType(null)
        setScores([])
        loadAppeals()
      } else {
        message.error(res.message || '申诉提交失败')
      }
    } catch (error) {
      message.error('申诉提交失败')
    }
  }

  const uploadProps: UploadProps = {
    name: 'file',
    action: '/api/upload',
    fileList: fileList,
    maxCount: 1,
    onChange(info) {
      const { file, fileList: newFileList } = info
      setFileList(newFileList)
      
      if (file.status === 'done') {
        message.success(`${file.name} 上传成功`)
        if (file.response && file.response.code === 200 && file.response.data) {
          setEvidenceUrl(file.response.data.url)
        }
      } else if (file.status === 'error') {
        message.error(`${file.name} 上传失败`)
      }
    },
    beforeUpload(file) {
      const isLt10M = file.size / 1024 / 1024 < 10
      if (!isLt10M) {
        message.error('文件大小不能超过 10MB')
      }
      return isLt10M
    }
  }

  const handleOpenModal = () => {
    setIsModalVisible(true)
    form.resetFields()
    setFileList([])
    setEvidenceUrl('')
    setSelectedType(null)
    setScores([])
  }

  return (
    <div>
      <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>成绩申诉</h2>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleOpenModal}>
          提交申诉
        </Button>
      </div>

      <Spin spinning={loading}>
        {appeals.length > 0 ? (
          <List
            dataSource={appeals}
            renderItem={(item) => (
              <List.Item>
                <Card style={{ width: '100%' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ marginBottom: 8, display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        <h3 style={{ margin: 0 }}>{item.title}</h3>
                        {getStatusTag(item.status)}
                        <Tag color="blue">{getTypeText(item.type)}</Tag>
                        {item.evidenceUrl && (
                          <Tag color="cyan" icon={<PaperClipOutlined />}>有凭证</Tag>
                        )}
                      </div>
                      <p style={{ margin: '8px 0', color: '#666' }}>{item.content}</p>
                      {item.evidenceUrl && (
                        <div style={{ margin: '8px 0' }}>
                          <a 
                            href={getFullUrl(item.evidenceUrl)} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: '#1890ff' }}
                          >
                            <FileTextOutlined />
                            查看凭证
                          </a>
                        </div>
                      )}
                      <p style={{ margin: '4px 0', color: '#999', fontSize: 12 }}>
                        提交时间：{item.createTime}
                      </p>
                      {item.reply && (
                        <Card 
                          style={{ marginTop: 16, backgroundColor: '#f5f5f5', border: '1px solid #d9d9d9' }} 
                          size="small"
                          title="回复"
                        >
                          <p style={{ margin: 0 }}>{item.reply}</p>
                          <p style={{ margin: '8px 0 0 0', color: '#999', fontSize: 12 }}>
                            回复时间：{item.repliedAt}
                          </p>
                        </Card>
                      )}
                    </div>
                    {canCancel(item.status) && (
                      <Popconfirm
                        title="确定要撤销这个申诉吗？"
                        description="撤销后将无法恢复，请谨慎操作"
                        onConfirm={() => handleCancelAppeal(item.id)}
                        okText="确定"
                        cancelText="取消"
                      >
                        <Button 
                          danger 
                          type="text" 
                          icon={<DeleteOutlined />}
                        >
                          撤销
                        </Button>
                      </Popconfirm>
                    )}
                  </div>
                </Card>
              </List.Item>
            )}
          />
        ) : (
          <Empty description="暂无申诉记录" />
        )}
      </Spin>

      <Modal
        title="提交成绩申诉"
        open={isModalVisible}
        onCancel={() => setIsModalVisible(false)}
        footer={null}
        width={600}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
        >
          <Form.Item
            name="type"
            label="申诉类型"
            rules={[{ required: true, message: '请选择申诉类型' }]}
          >
            <Select placeholder="请选择申诉类型" onChange={handleTypeChange}>
              <Option value={1}>作业</Option>
              <Option value={2}>考试</Option>
              <Option value={3}>实验</Option>
              <Option value={4}>实训</Option>
              <Option value={5}>课程</Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="scoreId"
            label="选择成绩"
            rules={[{ required: true, message: '请选择要申诉的成绩' }]}
          >
            <Select 
              placeholder={selectedType ? "请选择要申诉的成绩" : "请先选择申诉类型"}
              disabled={!selectedType}
              showSearch
              optionFilterProp="children"
              filterOption={(input, option) =>
                (option?.children as unknown as string)?.toLowerCase().includes(input.toLowerCase())
              }
            >
              {scores.map((score) => (
                <Option key={score.id} value={score.id}>
                  {score.relationName} - {score.score}/{score.totalScore}
                </Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="title"
            label="申诉标题"
            rules={[{ required: true, message: '请输入申诉标题' }]}
          >
            <Input placeholder="请输入申诉标题" />
          </Form.Item>

          <Form.Item
            name="content"
            label="申诉内容"
            rules={[{ required: true, message: '请输入申诉内容' }]}
          >
            <TextArea 
              rows={6} 
              placeholder="请详细描述申诉原因和问题..."
            />
          </Form.Item>

          <Form.Item
            name="evidenceUrl"
            label="上传凭证"
          >
            <Upload {...uploadProps}>
              <Button icon={<UploadOutlined />}>点击上传</Button>
            </Upload>
            <div style={{ color: '#999', fontSize: 12, marginTop: 4 }}>
              支持图片、PDF等格式，文件大小不超过 10MB
            </div>
          </Form.Item>

          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space>
              <Button onClick={() => setIsModalVisible(false)}>取消</Button>
              <Button type="primary" htmlType="submit">提交</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
