import { Card, Button, Space, message, Spin, Modal, Radio, Checkbox, Input, Statistic, Row, Col, Alert, Tag } from 'antd'
import { ArrowLeftOutlined, ClockCircleOutlined, StarOutlined, StarFilled } from '@ant-design/icons'
import { useState, useEffect, useRef, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { examApi } from '../../api'

const { TextArea } = Input

export default function ExamDo() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [examData, setExamData] = useState<any>(null)
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [answers, setAnswers] = useState<Map<number, any>>(new Map())
  const [markedQuestions, setMarkedQuestions] = useState<Set<number>>(new Set())
  const [cheatScreenCount, setCheatScreenCount] = useState(0)
  const [remainingTime, setRemainingTime] = useState(0)
  const [confirmModalVisible, setConfirmModalVisible] = useState(false)
  const [startTime, setStartTime] = useState<number>(0)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)
  const isMountedRef = useRef(true)

  const loadExam = useCallback(async () => {
    setLoading(true)
    try {
      const res: any = await examApi.enterExam(Number(id))
      if (res.code === 200 && res.data?.success) {
        const data = res.data
        setExamData(data)

        const answerMap = new Map<number, any>()
        const markedSet = new Set<number>()
        
        if (data.answers) {
          Object.values(data.answers).forEach((answer: any) => {
            if (answer?.answerContent) {
              let parsedAnswer = answer.answerContent
              // 检查题目类型，如果是多选题且答案是逗号分隔的，转换成数组
              const question = data.questions?.find((q: any) => q.id === answer.questionId)
              if (question?.type === 2 && typeof parsedAnswer === 'string' && parsedAnswer.includes(',')) {
                parsedAnswer = parsedAnswer.split(',')
              }
              answerMap.set(answer.questionId, parsedAnswer)
            }
            if (answer?.isMarked === 1) {
              markedSet.add(answer.questionId)
            }
          })
        }
        
        setAnswers(answerMap)
        setMarkedQuestions(markedSet)

        if (data.record?.cheatScreenCount !== undefined) {
          setCheatScreenCount(data.record.cheatScreenCount)
        }

        // 初始化倒计时
        if (data.exam?.duration) {
          const durationSeconds = data.exam.duration * 60
          setRemainingTime(durationSeconds)
        }
        
        // 记录开始答题时间
        setStartTime(Date.now())
      } else {
        message.error(res.data?.message || '进入考试失败')
        navigate('/exams')
      }
    } catch (error: any) {
      message.error(error.response?.data?.message || error.message || '进入考试失败')
      navigate('/exams')
    } finally {
      setLoading(false)
    }
  }, [id, navigate])

  useEffect(() => {
    isMountedRef.current = true
    loadExam()
    return () => {
      isMountedRef.current = false
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [loadExam])

  // 倒计时
  useEffect(() => {
    if (examData && remainingTime > 0 && isMountedRef.current) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
      
      intervalRef.current = setInterval(() => {
        setRemainingTime(prev => {
          if (prev <= 1) {
            handleSubmit()
            return 0
          }
          return prev - 1
        })
      }, 1000)
      
      return () => {
        if (intervalRef.current) {
          clearInterval(intervalRef.current)
        }
      }
    }
  }, [examData])

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden && examData) {
        const newCount = cheatScreenCount + 1
        setCheatScreenCount(newCount)
        
        if (newCount >= (examData.exam?.allowCheatScreenCount || 3)) {
          message.warning('切屏次数过多，系统将自动提交试卷！')
          setTimeout(() => handleSubmit(), 2000)
        } else {
          message.warning(`检测到切屏！已切屏 ${newCount} 次`)
        }
        
        if (examData.record?.id) {
          examApi.logAction({
            recordId: examData.record.id,
            actionType: 'switch_tab',
            details: `切屏第 ${newCount} 次`
          })
        }
      }
    }

    const handleCopy = (e: ClipboardEvent) => {
      e.preventDefault()
      message.warning('考试期间禁止复制！')
      if (examData.record?.id) {
        examApi.logAction({
          recordId: examData.record.id,
          actionType: 'copy',
          details: '尝试复制内容'
        })
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)
    document.addEventListener('copy', handleCopy)

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      document.removeEventListener('copy', handleCopy)
    }
  }, [examData, cheatScreenCount])

  useEffect(() => {
    if (answers.size > 0 && examData?.record?.id) {
      const timer = setTimeout(() => {
        saveCurrentAnswer()
      }, 3000)
      return () => clearTimeout(timer)
    }
  }, [answers])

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

  const handleAnswerChange = (questionId: number, value: any) => {
    const newAnswers = new Map(answers)
    newAnswers.set(questionId, value)
    setAnswers(newAnswers)
  }

  const handleMarkQuestion = (questionId: number) => {
    const newMarked = new Set(markedQuestions)
    if (newMarked.has(questionId)) {
      newMarked.delete(questionId)
    } else {
      newMarked.add(questionId)
    }
    setMarkedQuestions(newMarked)
    if (examData?.record?.id) {
      examApi.saveAnswer({
        recordId: examData.record.id,
        questionId,
        isMarked: newMarked.has(questionId)
      })
    }
  }

  const saveCurrentAnswer = async () => {
    if (!examData?.record?.id) return
    
    const currentQuestion = examData.questions?.[currentQuestionIndex]
    if (!currentQuestion) return
    
    const answer = answers.get(currentQuestion.id)
    
    try {
      await examApi.saveAnswer({
        recordId: examData.record.id,
        questionId: currentQuestion.id,
        answer: answer,
        isMarked: markedQuestions.has(currentQuestion.id)
      })
    } catch (error) {
      console.error('保存答案失败', error)
      // 这里不显示全局错误提示，避免打扰用户答题
    }
  }

  const handleQuestionClick = (index: number) => {
    saveCurrentAnswer()
    setCurrentQuestionIndex(index)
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

  const renderQuestion = (question: any, index: number) => {
    if (!question) return null
    
    const answer = answers.get(question.id)
    const options = parseOptions(question.options)
    const isMarked = markedQuestions.has(question.id)

    return (
      <Card
        title={
          <Space>
            <span>第 {index + 1} 题</span>
            {getQuestionTypeTag(question.type)}
            <span style={{ color: '#faad14' }}>({question.score}分)</span>
            <Button
              type="text"
              icon={isMarked ? <StarFilled style={{ color: '#faad14' }} /> : <StarOutlined />}
              onClick={(e) => {
                e.stopPropagation()
                handleMarkQuestion(question.id)
              }}
            >
              {isMarked ? '已标记' : '标记重点'}
            </Button>
          </Space>
        }
      >
        <div style={{ marginBottom: 24, fontSize: '16px', lineHeight: '1.6' }}>{question.title}</div>
        
        {question.type === 1 && (
          <Radio.Group
            value={answer}
            onChange={(e) => handleAnswerChange(question.id, e.target.value)}
          >
            {options.map((opt: any, idx: number) => (
              <Radio key={idx} value={opt.value} style={{ display: 'block', marginBottom: 12, fontSize: '15px' }}>
                {opt.label}
              </Radio>
            ))}
          </Radio.Group>
        )}

        {question.type === 2 && (
          <Checkbox.Group
            value={answer || []}
            onChange={(checkedValues) => handleAnswerChange(question.id, checkedValues)}
          >
            {options.map((opt: any, idx: number) => (
              <Checkbox key={idx} value={opt.value} style={{ display: 'block', marginBottom: 12, fontSize: '15px' }}>
                {opt.label}
              </Checkbox>
            ))}
          </Checkbox.Group>
        )}

        {question.type === 3 && (
          <Radio.Group
            value={answer}
            onChange={(e) => handleAnswerChange(question.id, e.target.value)}
          >
            <Radio value="A" style={{ marginRight: 20, fontSize: '15px' }}>正确</Radio>
            <Radio value="B" style={{ fontSize: '15px' }}>错误</Radio>
          </Radio.Group>
        )}

        {(question.type === 4 || question.type === 5 || question.type === 6) && (
          <TextArea
            value={answer || ''}
            onChange={(e) => handleAnswerChange(question.id, e.target.value)}
            placeholder="请输入答案"
            rows={6}
          />
        )}
      </Card>
    )
  }

  const handleSubmit = async () => {
    if (!examData?.record?.id) return
    
    setSubmitting(true)
    try {
      await saveCurrentAnswer()
      await examApi.submitExam(examData.record.id)
      message.success('提交成功！')
      navigate(`/exams/${id}/result`)
    } catch (error) {
      message.error('提交失败')
    } finally {
      setSubmitting(false)
      setConfirmModalVisible(false)
    }
  }

  const getQuestionStatus = (index: number) => {
    const question = examData?.questions?.[index]
    if (!question) return 'wait'
    const answer = answers.get(question.id)
    const isMarked = markedQuestions.has(question.id)
    
    if (isMarked) return 'process'
    if (answer !== undefined && answer !== null && answer !== '') {
      if (Array.isArray(answer) && answer.length > 0) {
        return 'finish'
      }
      if (!Array.isArray(answer)) {
        return 'finish'
      }
    }
    return 'wait'
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
  }

  return (
    <div>
      {/* 水印一直显示 */}
      <div style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        pointerEvents: 'none',
        zIndex: 9999,
        opacity: 0.08,
        fontSize: '36px',
        color: '#000',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transform: 'rotate(-30deg)',
        userSelect: 'none',
        fontWeight: 'bold'
      }}>
        学生考试 - 禁止作弊
      </div>

      <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Space>
          <Button icon={<ArrowLeftOutlined />} onClick={() => setConfirmModalVisible(true)}>
            退出考试
          </Button>
        </Space>
        <Space size="large">
          <Statistic
            title="剩余时间"
            value={remainingTime}
            formatter={formatTime}
            valueStyle={{ color: remainingTime < 300 ? '#cf1322' : '#3f8600' }}
            prefix={<ClockCircleOutlined />}
          />
          <Tag color={cheatScreenCount >= 2 ? 'warning' : 'default'}>
            切屏次数：{cheatScreenCount}/{examData?.exam?.allowCheatScreenCount || 3}
          </Tag>
        </Space>
      </div>

      <Spin spinning={loading}>
        {examData && examData.questions && (
          <Row gutter={24}>
            <Col span={6}>
              <Card title="答题卡" size="small">
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {examData.questions.map((_q: any, idx: number) => {
                    const status = getQuestionStatus(idx)
                    let bgColor = '#fff'
                    if (status === 'finish') bgColor = '#52c41a'
                    if (status === 'process') bgColor = '#faad14'
                    
                    return (
                      <Button
                        key={idx}
                        type={idx === currentQuestionIndex ? 'primary' : 'default'}
                        style={{
                          backgroundColor: idx === currentQuestionIndex ? undefined : bgColor,
                          color: status !== 'wait' && idx !== currentQuestionIndex ? '#fff' : undefined,
                          minWidth: 40
                        }}
                        onClick={() => handleQuestionClick(idx)}
                      >
                        {idx + 1}
                      </Button>
                    )
                  })}
                </div>
              </Card>
              <div style={{ marginTop: 24, textAlign: 'center' }}>
                <Button type="primary" size="large" onClick={() => setConfirmModalVisible(true)} loading={submitting}>
                  提交试卷
                </Button>
              </div>
            </Col>
            <Col span={18}>
              {cheatScreenCount >= 2 && (
                <Alert
                  message="警告"
                  description={`您已切屏 ${cheatScreenCount} 次，请注意考试纪律！继续切屏将自动提交试卷。`}
                  type="warning"
                  showIcon
                  style={{ marginBottom: 16 }}
                />
              )}
              
              {examData.questions[currentQuestionIndex] && (
                <div>
                  {renderQuestion(examData.questions[currentQuestionIndex], currentQuestionIndex)}
                  
                  <div style={{ marginTop: 24, display: 'flex', justifyContent: 'space-between' }}>
                    <Button
                      disabled={currentQuestionIndex === 0}
                      onClick={() => handleQuestionClick(currentQuestionIndex - 1)}
                    >
                      上一题
                    </Button>
                    <Button
                      disabled={currentQuestionIndex === examData.questions.length - 1}
                      onClick={() => handleQuestionClick(currentQuestionIndex + 1)}
                    >
                      下一题
                    </Button>
                  </div>
                </div>
              )}
            </Col>
          </Row>
        )}
      </Spin>

      <Modal
        title="确认提交"
        open={confirmModalVisible}
        onOk={handleSubmit}
        onCancel={() => setConfirmModalVisible(false)}
        confirmLoading={submitting}
        okText="确认提交"
        cancelText="取消"
      >
        <p>确定要提交试卷吗？提交后将无法修改答案。</p>
        <p>
          已作答：{answers.size} / {examData?.questions?.length || 0} 题
        </p>
      </Modal>
    </div>
  )
}
