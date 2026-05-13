import { Card, Button, Descriptions, Tag, message, Spin, Divider, Row, Col } from 'antd'
import { ArrowLeftOutlined, CheckCircleOutlined, CloseCircleOutlined, MinusCircleOutlined } from '@ant-design/icons'
import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { homeworkApi } from '../../api'

export default function HomeworkResult() {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<any>(null)

  const loadResult = async () => {
    if (!id) return
    setLoading(true)
    try {
      const homeworkRes: any = await homeworkApi.getHomeworkDetail(Number(id))
      if (homeworkRes.code === 200 && homeworkRes.data?.submission?.id) {
        const submissionId = homeworkRes.data.submission.id
        const res: any = await homeworkApi.getGradedResult(submissionId)
        if (res.code === 200) {
          setResult(res.data)
        }
      }
    } catch (error) {
      message.error('加载结果失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadResult()
  }, [id])

  const getQuestionTypeText = (type: number) => {
    const types = ['', '单选题', '多选题', '判断题', '填空题', '简答题', '编程题', '富文本']
    return types[type] || '未知'
  }

  const getCorrectIcon = (isCorrect: number | null) => {
    if (isCorrect === 1) {
      return <CheckCircleOutlined style={{ color: '#52c41', fontSize: 20 }} />
    } else if (isCorrect === 0) {
      return <CloseCircleOutlined style={{ color: '#ff4d4f', fontSize: 20 }} />
    } else {
      return <MinusCircleOutlined style={{ color: '#d9d9d9', fontSize: 20 }} />
    }
  }

  const parseOptions = (optionsStr: string) => {
    try {
      if (!optionsStr) return []
      let parsed = optionsStr
      if (typeof optionsStr === 'string') {
        parsed = JSON.parse(optionsStr)
      }
      if (!Array.isArray(parsed)) return []
      return parsed.map((opt: string, index: number) => {
        const letter = String.fromCharCode(65 + index) // A, B, C, D...
        if (opt.includes('.')) {
          const match = opt.match(/^([A-Z]|[0-9])[.、]?\s*(.*)$/)
          if (match) {
            return { label: `${letter}. ${match[2]}`, value: match[1] }
          }
        }
        return { label: `${letter}. ${opt}`, value: letter }
      })
    } catch {
      return []
    }
  }

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/homework')}>
          返回
        </Button>
      </div>

      <Spin spinning={loading}>
        {result && (
          <>
            <Card title={result.homework?.title}>
              <Descriptions column={2}>
                <Descriptions.Item label="总分">{result.homework?.totalScore}分</Descriptions.Item>
                <Descriptions.Item label="我的得分">
                  <Tag color={result.submission?.totalScore >= result.homework?.passScore ? 'success' : 'error'}>
                    {result.submission?.totalScore}分
                  </Tag>
                </Descriptions.Item>
                <Descriptions.Item label="提交时间">{result.submission?.submitTime}</Descriptions.Item>
                <Descriptions.Item label="批阅时间">{result.submission?.gradeTime || '待批阅'}</Descriptions.Item>
                {result.submission?.comment && (
                  <Descriptions.Item label="评语" span={2}>{result.submission.comment}</Descriptions.Item>
                )}
              </Descriptions>
            </Card>

            <Divider />

            {result.answers?.map((item: any, index: number) => {
              const question = item.question
              const answer = item.answer
              const options = parseOptions(question?.options)

              return (
                <Card key={answer?.id || index} style={{ marginBottom: 16 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
                    <div>
                      <span style={{ fontWeight: 'bold', fontSize: '16px' }}>{index + 1}.</span>
                      <Tag color="blue" style={{ marginLeft: 8 }}>[{getQuestionTypeText(question?.type)}]</Tag>
                      <span style={{ marginLeft: 8 }}>({answer?.score || 0}/{question?.score}分)</span>
                    </div>
                    {getCorrectIcon(answer?.isCorrect)}
                  </div>
                  
                  {/* 题目内容 */}
                  <div style={{ marginBottom: 16, fontSize: '16px', lineHeight: '1.6' }} dangerouslySetInnerHTML={{ __html: question?.title }} />
                  
                  {/* 选项显示 */}
                  {(question?.type === 1 || question?.type === 2) && options.length > 0 && (
                    <div style={{ marginBottom: 16, padding: '12px', backgroundColor: '#fafafa', borderRadius: '4px' }}>
                      <Divider orientation="left" style={{ marginTop: 0 }}>选项</Divider>
                      {options.map((opt: any, idx: number) => (
                        <div key={idx} style={{ marginBottom: 8, fontSize: '15px' }}>
                          {opt.label}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* 判断题选项 */}
                  {question?.type === 3 && (
                    <div style={{ marginBottom: 16, padding: '12px', backgroundColor: '#fafafa', borderRadius: '4px' }}>
                      <Divider orientation="left" style={{ marginTop: 0 }}>选项</Divider>
                      <div style={{ marginBottom: 8, fontSize: '15px' }}>A. 正确</div>
                      <div style={{ fontSize: '15px' }}>B. 错误</div>
                    </div>
                  )}
                  
                  {/* 答案区域 */}
                  <Row gutter={24}>
                    <Col span={12}>
                      <div style={{ marginBottom: 8 }}>
                        <strong>我的答案：</strong>
                      </div>
                      <div style={{ padding: '12px', backgroundColor: '#f5f5f5', borderRadius: '4px' }}>
                        {answer?.answerContent || answer?.answer || '（未作答）'}
                      </div>
                    </Col>
                    {question?.answer && (
                      <Col span={12}>
                        <div style={{ marginBottom: 8 }}>
                          <strong>参考答案：</strong>
                        </div>
                        <div style={{ padding: '12px', backgroundColor: '#e6f7ff', borderRadius: '4px' }}>
                          {question.answer}
                        </div>
                      </Col>
                    )}
                  </Row>

                  {/* 解析 */}
                  {question?.analysis && (
                    <div style={{ marginTop: 16, padding: '12px', backgroundColor: '#f6ffed', borderRadius: '4px' }}>
                      <Divider orientation="left" style={{ marginTop: 0 }}>解析</Divider>
                      <div style={{ fontSize: '15px' }}>{question.analysis}</div>
                    </div>
                  )}

                  {/* 教师评语 */}
                  {answer?.comment && (
                    <div style={{ marginTop: 16, padding: '12px', backgroundColor: '#fff7e6', borderRadius: '4px' }}>
                      <Divider orientation="left" style={{ marginTop: 0 }}>教师评语</Divider>
                      <div style={{ fontSize: '15px' }}>{answer.comment}</div>
                    </div>
                  )}
                </Card>
              )
            })}
          </>
        )}
      </Spin>
    </div>
  )
}
