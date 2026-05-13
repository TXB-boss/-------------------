import { useState, useEffect } from 'react'
import { Card, Input, Select, Button, Typography, message } from 'antd'
import { PlusOutlined } from '@ant-design/icons'
import { problemApi } from '../../api'

const { Title, Text } = Typography
const { TextArea } = Input
const { Option } = Select

export default function AskQuestion() {
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [categoryId, setCategoryId] = useState<number | null>(null)
  const [categories, setCategories] = useState<any[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    loadCategories()
  }, [])

  const loadCategories = async () => {
    try {
      const res: any = await problemApi.getQuestionCategories()
      if (res.code === 200) {
        setCategories(res.data || [])
      }
    } catch (error) {
      console.error('Failed to load categories:', error)
    }
  }

  const handleSubmit = async () => {
    if (!title.trim() || !content.trim() || !categoryId) {
      message.warning('请填写完整信息')
      return
    }
    try {
      setLoading(true)
      const res: any = await problemApi.createProblem({ title, description: content, categoryId })
      if (res.code === 200) {
        message.success('问题提交成功')
        setTitle('')
        setContent('')
        setCategoryId(null)
      }
    } catch (error) {
      message.error('问题提交失败')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ padding: '20px 0' }}>
      <Title level={3} style={{ marginBottom: 24 }}>我要提问</Title>
      <Card style={{ borderRadius: 12, boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}>
        <Text type="secondary" style={{ display: 'block', marginBottom: 24, fontSize: 15 }}>
          请详细描述您遇到的问题，我们将尽快为您处理。
        </Text>
        <Input
          placeholder="请输入问题标题"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          style={{ marginBottom: 16 }}
          size="large"
        />
        <Select
          placeholder="请选择问题分类"
          value={categoryId}
          onChange={setCategoryId}
          style={{ width: '100%', marginBottom: 16 }}
          size="large"
        >
          {categories.map((c) => (
            <Option key={c.id} value={c.id}>{c.name}</Option>
          ))}
        </Select>
        <TextArea
          rows={8}
          placeholder="请详细描述您的问题..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          style={{ marginBottom: 24 }}
        />
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={handleSubmit}
          loading={loading}
          size="large"
          style={{ width: '100%', height: 48, fontSize: 16 }}
        >
          提交问题
        </Button>
      </Card>
    </div>
  )
}
