import { useState, useEffect } from 'react'
import { List, Card, Collapse, Typography, Input, Spin, Empty, Space, Tag, Select, Row, Col } from 'antd'
import { SearchOutlined, FireOutlined, QuestionCircleOutlined, EyeOutlined, FolderOutlined } from '@ant-design/icons'
import { problemApi } from '../../api'

const { Title, Text } = Typography
const { Panel } = Collapse
const { Option } = Select

export default function FAQList() {
  const [faqs, setFaqs] = useState<any[]>([])
  const [categories, setCategories] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null)
  const [searchText, setSearchText] = useState('')

  useEffect(() => {
    loadCategories()
  }, [])

  useEffect(() => {
    loadFAQs()
  }, [selectedCategory])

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

  const loadFAQs = async () => {
    try {
      setLoading(true)
      let res: any
      if (selectedCategory) {
        res = await problemApi.getFAQsByCategory(selectedCategory, 1, 50)
      } else {
        res = await problemApi.getHotFAQs(1, 50)
      }
      if (res.code === 200) {
        setFaqs(res.data.records || [])
      }
    } catch (error) {
      console.error('Failed to load FAQs:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = async (value: string) => {
    setSearchText(value)
    if (!value.trim()) {
      loadFAQs()
      return
    }
    try {
      setLoading(true)
      const res: any = await problemApi.searchFAQ(value, 1, 50)
      if (res.code === 200) {
        setFaqs(res.data.records || [])
      }
    } catch (error) {
      console.error('Failed to search FAQs:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCategoryChange = (value: number | null) => {
    setSelectedCategory(value)
    setSearchText('')
  }

  const getCategoryName = (id: number) => {
    const cat = categories.find(c => c.id === id)
    return cat ? cat.name : ''
  }

  return (
    <div style={{ padding: '20px 0' }}>
      <Title level={3} style={{ marginBottom: 24 }}>常见问题</Title>
      
      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col xs={24} md={12}>
          <Select
            placeholder="选择分类"
            allowClear
            style={{ width: '100%' }}
            onChange={handleCategoryChange}
            value={selectedCategory}
            prefix={<FolderOutlined />}
          >
            {categories.map((c) => (
              <Option key={c.id} value={c.id}>{c.name}</Option>
            ))}
          </Select>
        </Col>
        <Col xs={24} md={12}>
          <Input.Search
            placeholder="搜索常见问题..."
            prefix={<SearchOutlined />}
            onSearch={handleSearch}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            allowClear
          />
        </Col>
      </Row>

      <Spin spinning={loading}>
        {faqs.length > 0 ? (
          <List
            dataSource={faqs}
            renderItem={(item) => (
              <List.Item style={{ padding: '8px 0' }}>
                <Card
                  style={{ 
                    width: '100%', 
                    borderRadius: 12, 
                    boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                    border: 'none',
                    overflow: 'hidden'
                  }}
                  bodyStyle={{ padding: '16px 20px' }}
                >
                  <Collapse 
                    bordered={false} 
                    expandIconPosition="end"
                    style={{ background: 'transparent' }}
                  >
                    <Panel
                      key={item.id}
                      header={
                        <Space style={{ width: '95%' }} wrap>
                          <QuestionCircleOutlined style={{ color: '#1890ff', fontSize: 18 }} />
                          <Text strong style={{ fontSize: 15, color: '#333' }}>{item.question}</Text>
                          {item.isHot === 1 && (
                            <Tag color="orange" icon={<FireOutlined />} style={{ marginLeft: 'auto' }}>热门</Tag>
                          )}
                          {item.categoryId && (
                            <Tag color="blue">{getCategoryName(item.categoryId)}</Tag>
                          )}
                        </Space>
                      }
                      style={{ background: 'transparent', border: 'none' }}
                    >
                      <div style={{ 
                        padding: '16px 20px', 
                        background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)', 
                        borderRadius: 8,
                        marginBottom: 12
                      }}>
                        <Text style={{ fontSize: 15, lineHeight: 1.8, color: '#444' }}>{item.answer}</Text>
                      </div>
                      <Space style={{ fontSize: 13, color: '#999' }}>
                        <EyeOutlined />
                        <span>浏览: {item.viewCount || 0}</span>
                      </Space>
                    </Panel>
                  </Collapse>
                </Card>
              </List.Item>
            )}
          />
        ) : (
          <Empty 
            description="暂无常见问题" 
            style={{ marginTop: 64 }}
            image={Empty.PRESENTED_IMAGE_SIMPLE}
          />
        )}
      </Spin>
    </div>
  )
}
