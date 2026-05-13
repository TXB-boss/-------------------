import { useState, useEffect } from 'react'
import { List, Card, Tag, Pagination, Spin, Empty, Typography, Space, Select, Button, Popconfirm, message } from 'antd'
import { ClockCircleOutlined, CheckCircleOutlined, ExclamationCircleOutlined, DeleteOutlined } from '@ant-design/icons'
import { problemApi } from '../../api'

const { Title, Text } = Typography
const { Option } = Select

const statusColors: Record<number, string> = {
  0: 'default',
  1: 'blue',
  2: 'green',
  3: 'red'
}

const statusLabels: Record<number, string> = {
  0: '待处理',
  1: '处理中',
  2: '已解决',
  3: '已关闭'
}

export default function ProblemList() {
  const [problems, setProblems] = useState<any[]>([])
  const [categories, setCategories] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [status, setStatus] = useState<number>()
  const [categoryId, setCategoryId] = useState<number>()

  useEffect(() => {
    loadCategories()
  }, [])

  useEffect(() => {
    loadProblems()
  }, [page, status, categoryId])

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

  const loadProblems = async () => {
    try {
      setLoading(true)
      const res: any = await problemApi.getMyProblems(page, 10, status, categoryId)
      if (res.code === 200) {
        setProblems(res.data.records || [])
        setTotal(res.data.total || 0)
      }
    } catch (error) {
      console.error('Failed to load problems:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: number) => {
    try {
      const res: any = await problemApi.deleteProblem(id)
      if (res.code === 200) {
        message.success('删除成功')
        loadProblems()
      } else {
        message.error(res.message || '删除失败')
      }
    } catch (error) {
      message.error('删除失败')
    }
  }

  const getStatusIcon = (status: number) => {
    switch (status) {
      case 0: return <ClockCircleOutlined />
      case 1: return <ExclamationCircleOutlined />
      case 2: return <CheckCircleOutlined />
      default: return <ClockCircleOutlined />
    }
  }

  const getCategoryName = (id: number) => {
    const cat = categories.find(c => c.id === id)
    return cat ? cat.name : '未分类'
  }

  return (
    <div style={{ padding: '20px 0' }}>
      <Title level={3} style={{ marginBottom: 24 }}>我的问题</Title>
      <Space style={{ marginBottom: 24 }} wrap>
        <Select
          placeholder="状态筛选"
          allowClear
          style={{ width: 150 }}
          onChange={(v) => { setStatus(v); setPage(1) }}
        >
          {Object.keys(statusLabels).map((s) => (
            <Option key={s} value={parseInt(s)}>{statusLabels[parseInt(s)]}</Option>
          ))}
        </Select>
        <Select
          placeholder="分类筛选"
          allowClear
          style={{ width: 150 }}
          onChange={(v) => { setCategoryId(v); setPage(1) }}
        >
          {categories.map((c) => (
            <Option key={c.id} value={c.id}>{c.name}</Option>
          ))}
        </Select>
      </Space>
      <Spin spinning={loading}>
        {problems.length > 0 ? (
          <>
            <List
              dataSource={problems}
              renderItem={(item) => (
                <List.Item style={{ padding: '12px 0' }}>
                  <Card
                    size="small"
                    style={{ width: '100%', borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}
                    actions={[
                      <Popconfirm
                        title="确定要删除这个问题吗？"
                        onConfirm={() => handleDelete(item.id)}
                        okText="确定"
                        cancelText="取消"
                      >
                        <Button type="text" danger icon={<DeleteOutlined />} size="small">删除</Button>
                      </Popconfirm>
                    ]}
                  >
                    <List.Item.Meta
                      avatar={getStatusIcon(item.status)}
                      title={
                        <Space>
                          <Text strong style={{ fontSize: 16 }}>{item.title}</Text>
                          <Tag color={statusColors[item.status]} style={{ marginLeft: 8 }}>
                            {statusLabels[item.status]}
                          </Tag>
                          <Tag color="blue">{getCategoryName(item.categoryId)}</Tag>
                        </Space>
                      }
                      description={
                        <div style={{ marginTop: 8 }}>
                          <Text style={{ color: '#555' }}>{item.description}</Text>
                          <div style={{ marginTop: 12, fontSize: 12, color: '#999' }}>
                            提交于 {item.createTime}
                          </div>
                        </div>
                      }
                    />
                  </Card>
                </List.Item>
              )}
            />
            <Pagination
              current={page}
              total={total}
              pageSize={10}
              onChange={(p) => setPage(p)}
              style={{ marginTop: 24, textAlign: 'center' }}
            />
          </>
        ) : (
          <Empty description="暂无问题" style={{ marginTop: 48 }} />
        )}
      </Spin>
    </div>
  )
}
