import { Card, List, Tag, Button, Space, Select, message, Empty, Spin, Pagination, Input, Modal, Popconfirm } from 'antd'
import { ClockCircleOutlined, CloseCircleOutlined, CheckCircleOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons'
import { useState, useEffect } from 'react'
import { homeworkApi } from '../../api'

const { Option } = Select
const { TextArea } = Input

const parseOptions = (optionsStr: string) => {
  try {
    if (!optionsStr) return []
    const parsed = JSON.parse(optionsStr)
    if (!Array.isArray(parsed)) return []
    return parsed.map((opt: string) => {
      const match = opt.match(/^([A-Z])[.、]?\s*(.*)$/)
      if (match) {
        return { label: `${match[1]}. ${match[2]}`, value: match[1] }
      }
      return { label: opt, value: opt }
    })
  } catch {
    return []
  }
}

export default function WrongQuestionBook() {
  const [loading, setLoading] = useState(false)
  const [wrongQuestions, setWrongQuestions] = useState<any[]>([])
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 })
  const [filterMastered, setFilterMastered] = useState<string | undefined>()
  const [retryModalVisible, setRetryModalVisible] = useState(false)
  const [currentQuestion, setCurrentQuestion] = useState<any>(null)
  const [retryAnswer, setRetryAnswer] = useState('')
  const [retryLoading, setRetryLoading] = useState(false)

  const loadWrongQuestions = async (page = 1, pageSize = 10) => {
    setLoading(true)
    try {
      const res: any = await homeworkApi.getWrongQuestions({ page, size: pageSize, isMastered: filterMastered && filterMastered !== '' ? Number(filterMastered) : undefined })
      if (res.code === 200) {
        setWrongQuestions(res.data.records || [])
        setPagination({
          current: res.data.current,
          pageSize: res.data.size,
          total: res.data.total
        })
      }
    } catch (error) {
      message.error('加载错题本失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadWrongQuestions()
  }, [filterMastered])

  const getQuestionTypeText = (type: number) => {
    const types = ['', '单选题', '多选题', '判断题', '填空题', '简答题', '编程题', '富文本']
    return types[type] || '未知题型'
  }

  const handleRetry = (item: any) => {
    setCurrentQuestion(item)
    setRetryAnswer('')
    setRetryModalVisible(true)
  }

  const handleSubmitRetry = async () => {
    if (!currentQuestion) return
    setRetryLoading(true)
    try {
      const res: any = await homeworkApi.retryWrongQuestion(currentQuestion.id, retryAnswer)
      if (res.code === 200) {
        message.success(res.data)
        setRetryModalVisible(false)
        loadWrongQuestions(pagination.current, pagination.pageSize)
      }
    } catch (error) {
      message.error('提交失败')
    } finally {
      setRetryLoading(false)
    }
  }

  const handleMarkAsMastered = async (id: number) => {
    try {
      const res: any = await homeworkApi.markAsMastered(id)
      if (res.code === 200) {
        message.success(res.data)
        loadWrongQuestions(pagination.current, pagination.pageSize)
      }
    } catch (error) {
      message.error('标记失败')
    }
  }

  const handleDeleteWrongQuestion = async (id: number) => {
    try {
      const res: any = await homeworkApi.deleteWrongQuestion(id)
      if (res.code === 200) {
        message.success(res.data)
        loadWrongQuestions(pagination.current, pagination.pageSize)
      }
    } catch (error) {
      message.error('删除失败')
    }
  }

  const renderQuestionWithOptions = (item: any) => {
    const question = item.question
    if (!question) return null

    const options = parseOptions(question.options)

    return (
      <div>
        <div style={{ marginBottom: 16 }} dangerouslySetInnerHTML={{ __html: question.title }} />
        
        {/* 显示选项 */}
        {(question.type === 1 || question.type === 2) && options.length > 0 && (
          <div style={{ marginBottom: 16, padding: '12px', backgroundColor: '#f5f5f5', borderRadius: '4px' }}>
            <p style={{ marginBottom: 8, fontWeight: 'bold' }}>选项：</p>
            {options.map((opt: any, idx: number) => (
              <div key={idx} style={{ marginBottom: 4 }}>{opt.label}</div>
            ))}
          </div>
        )}

        {/* 显示判断题选项 */}
        {question.type === 3 && (
          <div style={{ marginBottom: 16, padding: '12px', backgroundColor: '#f5f5f5', borderRadius: '4px' }}>
            <p style={{ marginBottom: 8, fontWeight: 'bold' }}>选项：</p>
            <div style={{ marginBottom: 4 }}>A. 正确</div>
            <div style={{ marginBottom: 4 }}>B. 错误</div>
          </div>
        )}

        <div style={{ marginBottom: 16, padding: '12px', backgroundColor: '#fff1f0', borderRadius: '4px' }}>
          <p style={{ marginBottom: 8, color: '#ff4d4f' }}>我的错误答案：</p>
          <p>{item.wrongAnswer || '（未作答）'}</p>
        </div>

        {question.answer && (
          <div style={{ marginBottom: 16, padding: '12px', backgroundColor: '#e6f7ff', borderRadius: '4px' }}>
            <p style={{ marginBottom: 8, color: '#1890ff' }}>参考答案：</p>
            <p>{question.answer}</p>
          </div>
        )}

        {question.analysis && (
          <div style={{ marginBottom: 16, padding: '12px', backgroundColor: '#f6ffed', borderRadius: '4px' }}>
            <p style={{ marginBottom: 8, color: '#52c41a' }}>解析：</p>
            <p>{question.analysis}</p>
          </div>
        )}
      </div>
    )
  }

  return (
    <div>
      <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>错题本</h2>
        <Select
          style={{ width: 150 }}
          placeholder="筛选状态"
          value={filterMastered}
          onChange={setFilterMastered}
        >
          <Option value="">全部错题</Option>
          <Option value="0">未掌握</Option>
          <Option value="1">已掌握</Option>
        </Select>
      </div>

      <Spin spinning={loading}>
        {wrongQuestions.length > 0 ? (
          <>
            <List
              dataSource={wrongQuestions}
              renderItem={(item) => (
                <List.Item>
                  <Card style={{ width: '100%' }}>
                    <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Space>
                        <span style={{ color: '#1890ff' }}>[{getQuestionTypeText(item.question?.type)}]</span>
                        {item.isMastered === 1 ? (
                          <Tag color="success"><CheckCircleOutlined /> 已掌握</Tag>
                        ) : (
                          <Tag color="error"><CloseCircleOutlined /> 未掌握</Tag>
                        )}
                        <Tag>错误次数：{item.wrongCount}</Tag>
                      </Space>
                      <Space>
                        <ClockCircleOutlined /> {item.wrongTime}
                      </Space>
                    </div>

                    {renderQuestionWithOptions(item)}

                    <div style={{ marginTop: 16 }}>
                      <Space>
                        {item.isMastered !== 1 && (
                          <Button
                            type="primary"
                            icon={<EditOutlined />}
                            onClick={() => handleRetry(item)}
                          >
                            重新练习
                          </Button>
                        )}
                        {item.isMastered !== 1 && (
                          <Button onClick={() => handleMarkAsMastered(item.id)}>
                            标记为已掌握
                          </Button>
                        )}
                        <Popconfirm
                          title="确定要删除这道错题吗？"
                          onConfirm={() => handleDeleteWrongQuestion(item.id)}
                          okText="确定"
                          cancelText="取消"
                        >
                          <Button danger icon={<DeleteOutlined />}>
                            删除错题
                          </Button>
                        </Popconfirm>
                      </Space>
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
                onChange={(page, pageSize) => loadWrongQuestions(page, pageSize)}
              />
            </div>
          </>
        ) : (
          <Empty description="暂无错题" />
        )}
      </Spin>

      <Modal
        title="重新练习"
        open={retryModalVisible}
        onOk={handleSubmitRetry}
        onCancel={() => setRetryModalVisible(false)}
        confirmLoading={retryLoading}
        width={600}
      >
        {currentQuestion && (
          <div>
            <div style={{ marginBottom: 16 }} dangerouslySetInnerHTML={{ __html: currentQuestion.question?.title }} />
            <TextArea
              rows={4}
              value={retryAnswer}
              onChange={(e) => setRetryAnswer(e.target.value)}
              placeholder="请输入你的答案"
            />
          </div>
        )}
      </Modal>
    </div>
  )
}
