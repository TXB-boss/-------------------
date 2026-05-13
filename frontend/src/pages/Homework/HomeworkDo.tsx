import { Card, Button, Radio, Checkbox, Input, message, Spin, Space, Divider, Modal } from 'antd'
import { ArrowLeftOutlined, SaveOutlined, SendOutlined } from '@ant-design/icons'
import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { homeworkApi } from '../../api'

const { TextArea } = Input

export default function HomeworkDo() {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [homework, setHomework] = useState<any>(null)
  const [questions, setQuestions] = useState<any[]>([])
  const [answers, setAnswers] = useState({} as Record<number, any>)

  const loadData = async () => {
    if (!id) return
    setLoading(true)
    try {
      const [homeworkRes, questionsRes, submissionRes] = await Promise.all([
        homeworkApi.getHomeworkDetail(Number(id)),
        homeworkApi.getQuestions(Number(id)),
        homeworkApi.getSubmission(Number(id))
      ])

      if ((homeworkRes as any).code === 200) {
        const homework = (homeworkRes as any).data
        setHomework(homework)
        
        // 检查是否已提交
        if ((submissionRes as any).data && ((submissionRes as any).data.status === 1 || (submissionRes as any).data.status === 2)) {
          message.warning('作业已提交，不能再次作答')
          navigate(`/homework/${id}/result`)
          return
        }
        
        // 检查答题时间
        const now = new Date()
        const startTime = new Date(homework.startTime)
        const endTime = new Date(homework.endTime)
        
        if (now < startTime) {
          message.warning('作业还未开始，无法作答')
          navigate('/homework')
          return
        }
        
        if (now > endTime) {
          message.warning('作业已过期，无法作答')
          navigate('/homework')
          return
        }
      }
      
      if ((questionsRes as any).code === 200) {
        setQuestions((questionsRes as any).data || [])
      }

      if ((submissionRes as any).code === 200 && (submissionRes as any).data) {
        const submissionId = (submissionRes as any).data.id
        try {
          const resultRes = await homeworkApi.getGradedResult(submissionId)
          if ((resultRes as any).code === 200 && (resultRes as any).data?.answers) {
            const answerMap = {} as Record<number, any>
            (resultRes as any).data.answers.forEach((item: any) => {
              answerMap[item.answer.questionId] = item.answer.answer
            })
            setAnswers(answerMap)
          }
        } catch (e) {
        }
      }
    } catch (error) {
      message.error('加载数据失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [id])

  const handleAnswerChange = (questionId: number, value: any) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: value
    }))
  }

  const handleSaveDraft = async () => {
    if (!id) return
    setSubmitting(true)
    try {
      const answerList = Object.entries(answers).map(([questionId, answer]) => ({
        questionId: Number(questionId),
        answer
      }))
      const res: any = await homeworkApi.saveDraft(Number(id), answerList)
      if (res.code === 200) {
        message.success(res.data)
      }
    } catch (error) {
      message.error('保存失败')
    } finally {
      setSubmitting(false)
    }
  }

  const handleSubmit = async () => {
    Modal.confirm({
      title: '确认提交',
      content: '提交后将无法修改，确定要提交吗？',
      onOk: async () => {
        if (!id) return
        setSubmitting(true)
        try {
          const answerList = Object.entries(answers).map(([questionId, answer]) => ({
            questionId: Number(questionId),
            answer
          }))
          const res: any = await homeworkApi.submitHomework(Number(id), answerList)
          if (res.code === 200) {
            message.success(res.data)
            navigate(`/homework/${id}/result`)
          }
        } catch (error) {
          message.error('提交失败')
        } finally {
          setSubmitting(false)
        }
      }
    })
  }

  const renderQuestion = (question: any) => {
    const value = answers[question.id]

    switch (question.type) {
      case 1:
        return (
          <Radio.Group
            value={value}
            onChange={(e) => handleAnswerChange(question.id, e.target.value)}
          >
            {question.options && JSON.parse(question.options).map((opt: string, idx: number) => (
              <Radio key={idx} value={String.fromCharCode(65 + idx)}>{opt}</Radio>
            ))}
          </Radio.Group>
        )
      case 2:
        return (
          <Checkbox.Group
            value={value ? value.split(',') : []}
            onChange={(checkedValues) => handleAnswerChange(question.id, checkedValues.join(','))}
          >
            {question.options && JSON.parse(question.options).map((opt: string, idx: number) => (
              <Checkbox key={idx} value={String.fromCharCode(65 + idx)}>{opt}</Checkbox>
            ))}
          </Checkbox.Group>
        )
      case 3:
        return (
          <Radio.Group
            value={value}
            onChange={(e) => handleAnswerChange(question.id, e.target.value)}
          >
            <Radio value="true">正确</Radio>
            <Radio value="false">错误</Radio>
          </Radio.Group>
        )
      case 4:
        return (
          <Input
            value={value}
            onChange={(e) => handleAnswerChange(question.id, e.target.value)}
            placeholder="请输入答案"
          />
        )
      case 5:
      case 7:
        return (
          <TextArea
            value={value}
            onChange={(e) => handleAnswerChange(question.id, e.target.value)}
            rows={4}
            placeholder="请输入答案"
          />
        )
      default:
        return <Input value={value} onChange={(e) => handleAnswerChange(question.id, e.target.value)} />
    }
  }

  const getQuestionTypeText = (type: number) => {
    const types = ['', '单选题', '多选题', '判断题', '填空题', '简答题', '编程题', '富文本']
    return types[type] || '未知'
  }

  return (
    <div>
      <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/homework')}>
          返回
        </Button>
        <Space>
          <Button
          icon={<SaveOutlined />}
          onClick={handleSaveDraft}
          loading={submitting}
        >
          保存草稿
        </Button>
        <Button
          type="primary"
          icon={<SendOutlined />}
          onClick={handleSubmit}
          loading={submitting}
        >
          提交作业
        </Button>
        </Space>
      </div>

      <Spin spinning={loading}>
        {homework && (
          <Card title={homework.title}>
            <div style={{ marginBottom: 24 }}>
              <p><strong>作业描述：</strong>{homework.description}</p>
              <p><strong>总分：</strong>{homework.totalScore}分</p>
              <p><strong>截止时间：</strong>{homework.endTime}</p>
            </div>

            <Divider />

            {questions.map((question, index) => (
              <Card key={question.id} style={{ marginBottom: 16 }}>
                <div style={{ marginBottom: 16 }}>
                  <Space>
                    <span style={{ fontWeight: 'bold' }}>{index + 1}.</span>
                    <span style={{ color: '#1890ff' }}>[{getQuestionTypeText(question.type)}]</span>
                    <span>({question.score}分)</span>
                  </Space>
                </div>
                <div style={{ marginBottom: 16 }} dangerouslySetInnerHTML={{ __html: question.title }} />
                {renderQuestion(question)}
              </Card>
            ))}
          </Card>
        )}
      </Spin>
    </div>
  )
}
