import { Card, Button, Space, message, Spin, Statistic, Row, Col, Descriptions, Divider, Tag, Result } from 'antd'
import { ArrowLeftOutlined, TrophyOutlined, CheckCircleOutlined, CloseCircleOutlined } from '@ant-design/icons'
import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { examApi } from '../../api'

export default function ExamResult() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<any>(null)

  const loadResult = async () => {
    setLoading(true)
    try {
      const res: any = await examApi.getExamResult(Number(id))
      if (res.code === 200) {
        setResult(res.data)
      }
    } catch (error) {
      message.error('加载考试结果失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadResult()
  }, [id])

  const getQuestionTypeText = (type: number) => {
    switch (type) {
      case 1:
        return '单选题'
      case 2:
        return '多选题'
      case 3:
        return '判断题'
      case 4:
        return '填空题'
      case 5:
        return '简答题'
      case 6:
        return '材料分析题'
      default:
        return '未知题型'
    }
  }

  const getQuestionTypeTag = (type: number) => {
    const colors = ['blue', 'green', 'orange', 'purple', 'cyan', 'magenta']
    return <Tag color={colors[type - 1]}>{getQuestionTypeText(type)}</Tag>
  }

  const isPassed = () => {
    if (!result?.exam || !result?.record) return false
    return (result.record.totalScore || 0) >= result.exam.passScore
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

  const renderAnswerDetail = (item: any, index: number) => {
    const question = item.question
    const answer = item.answer
    const options = parseOptions(question?.options)
    const isCorrect = answer?.isCorrect === 1

    return (
      <Card
        key={index}
        title={
          <Space>
            <span>第 {index + 1} 题</span>
            {question && getQuestionTypeTag(question.type)}
            <span style={{ color: '#faad14' }}>({question?.score}分)</span>
            {isCorrect ? (
              <Tag icon={<CheckCircleOutlined />} color="success">正确</Tag>
            ) : (
              <Tag icon={<CloseCircleOutlined />} color="error">错误</Tag>
            )}
            {answer?.score !== null && answer?.score !== undefined && (
              <Tag color="blue">得分：{answer.score}分</Tag>
            )}
          </Space>
        }
        style={{ marginBottom: 16 }}
      >
        {/* 题目内容 */}
        <div style={{ marginBottom: 16, fontSize: '16px', lineHeight: '1.6' }} dangerouslySetInnerHTML={{ __html: question?.title || '' }} />
        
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
              <strong>您的答案：</strong>
            </div>
            <div style={{ padding: 12, background: '#f5f5f5', borderRadius: 4 }}>
              {answer?.answerContent || '未作答'}
            </div>
          </Col>
          {result?.exam?.showAnswer === 1 && question?.answer && (
            <Col span={12}>
              <div style={{ marginBottom: 8 }}>
                <strong>参考答案：</strong>
              </div>
              <div style={{ padding: 12, background: '#e6f7ff', borderRadius: 4 }}>
                {question.answer}
              </div>
            </Col>
          )}
        </Row>

        {/* 解析 */}
        {question?.analysis && result?.exam?.showAnswer === 1 && (
          <div style={{ marginTop: 16 }}>
            <Divider orientation="left">解析</Divider>
            <div style={{ fontSize: '15px' }} dangerouslySetInnerHTML={{ __html: question.analysis }} />
          </div>
        )}
      </Card>
    )
  }

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/exams')}>
          返回
        </Button>
      </div>

      <Spin spinning={loading}>
        {result && (
          <>
            <Result
              status={isPassed() ? 'success' : 'warning'}
              title={
                <Space>
                  <TrophyOutlined />
                  {isPassed() ? '考试通过！' : '考试未通过'}
                </Space>
              }
              subTitle={result.exam?.name}
            />

            <Card style={{ marginBottom: 24 }}>
              <Row gutter={24}>
                <Col span={8}>
                  <Statistic
                    title="总分"
                    value={result.exam?.totalScore || 0}
                    suffix="分"
                    prefix={<TrophyOutlined />}
                  />
                </Col>
                <Col span={8}>
                  <Statistic
                    title="您的得分"
                    value={result.record?.totalScore || 0}
                    precision={2}
                    suffix="分"
                    valueStyle={{ color: '#3f8600' }}
                    prefix={<CheckCircleOutlined />}
                  />
                </Col>
                <Col span={8}>
                  <Statistic
                    title="及格分"
                    value={result.exam?.passScore || 0}
                    suffix="分"
                    valueStyle={{ color: isPassed() ? '#52c41' : '#cf1322' }}
                  />
                </Col>
              </Row>
              {result.record?.objectiveScore !== undefined && (
                <Row gutter={24} style={{ marginTop: 16 }}>
                  <Col span={12}>
                    <Statistic
                      title="客观题得分"
                      value={result.record.objectiveScore || 0}
                      suffix="分"
                    />
                  </Col>
                  {result.record?.subjectiveScore !== undefined && (
                    <Col span={12}>
                      <Statistic
                        title="主观题得分"
                        value={result.record.subjectiveScore || 0}
                        suffix="分"
                      />
                    </Col>
                  )}
                </Row>
              )}
              <Descriptions column={2} style={{ marginTop: 24 }}>
                <Descriptions.Item label="提交时间">{result.record?.submitTime}</Descriptions.Item>
                <Descriptions.Item label="进入次数">{result.record?.enterCount}次</Descriptions.Item>
                {result.record?.rank && (
                  <Descriptions.Item label="班级排名" span={2}>第 {result.record.rank} 名</Descriptions.Item>
                )}
              </Descriptions>
            </Card>

            {result.answers && result.answers.length > 0 && (
              <div>
                <Divider orientation="left">答题详情</Divider>
                {result.answers.map((item: any, index: number) => renderAnswerDetail(item, index))}
              </div>
            )}

            <div style={{ marginTop: 24, textAlign: 'center' }}>
              <Button onClick={() => navigate('/exams')}>返回考试列表</Button>
            </div>
          </>
        )}
      </Spin>
    </div>
  )
}
