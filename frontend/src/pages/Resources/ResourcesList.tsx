import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { List, Card, Select, Pagination, Spin, Empty, Tag, Typography, Space, Input, Image } from 'antd'
import { resourceApi } from '../../api'
import { FileTextOutlined, VideoCameraOutlined, FilePdfOutlined, FileWordOutlined, SearchOutlined } from '@ant-design/icons'

const { Title, Text } = Typography
const { Option } = Select
const { Search } = Input

const typeIcons: Record<string, any> = {
  document: <FileWordOutlined />,
  video: <VideoCameraOutlined />,
  pdf: <FilePdfOutlined />,
  default: <FileTextOutlined />
}

const typeLabels: Record<string, string> = {
  document: '文档',
  video: '视频',
  pdf: 'PDF',
  ppt: 'PPT',
  exercise: '习题'
}

const typeColors: Record<string, string> = {
  document: 'blue',
  video: 'green',
  pdf: 'red',
  ppt: 'orange',
  exercise: 'purple'
}

// 卡片背景色
const cardBackgrounds: Record<string, string> = {
  document: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  video: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
  pdf: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
  ppt: 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
  exercise: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  default: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)'
}

export default function ResourcesList() {
  const navigate = useNavigate()
  const [resources, setResources] = useState<any[]>([])
  const [filteredResources, setFilteredResources] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [type, setType] = useState<string>()
  const [searchKeyword, setSearchKeyword] = useState('')
  const [isSearchMode, setIsSearchMode] = useState(false)

  useEffect(() => {
    loadResources()
  }, [])

  useEffect(() => {
    filterResources()
  }, [resources, type, searchKeyword])

  const loadResources = async () => {
    try {
      setLoading(true)
      const res: any = await resourceApi.getResourceList({ page: 1, size: 100 })
      if (res.code === 200) {
        setResources(res.data.records || [])
        setTotal(res.data.total || 0)
      }
    } catch (error) {
      console.error('Failed to load resources:', error)
    } finally {
      setLoading(false)
    }
  }

  const filterResources = () => {
    let result = [...resources]

    // 应用关键词搜索
    if (searchKeyword.trim()) {
      const keyword = searchKeyword.toLowerCase().trim()
      result = result.filter(item => 
        (item.title?.toLowerCase().includes(keyword)) ||
        (item.description?.toLowerCase().includes(keyword))
      )
    }

    // 应用类型筛选
    if (type) {
      result = result.filter(item => item.type === type)
    }

    setFilteredResources(result)
  }

  const handleTypeChange = (value: string) => {
    setType(value)
    setPage(1)
  }

  const handleSearch = (value: string) => {
    setSearchKeyword(value)
    setIsSearchMode(!!value.trim())
    setPage(1)
  }

  const handleClearSearch = () => {
    setSearchKeyword('')
    setIsSearchMode(false)
    setType(undefined)
    setPage(1)
  }

  const handleCardClick = (id: number) => {
    navigate(`/resources/${id}`)
  }

  // 计算当前页显示的数据
  const pageSize = 12
  const startIndex = (page - 1) * pageSize
  const endIndex = startIndex + pageSize
  const currentPageData = filteredResources.slice(startIndex, endIndex)

  return (
    <div style={{ padding: '0 8px' }}>
      <Title level={3} style={{ marginBottom: 24 }}>
        {isSearchMode ? '搜索结果' : '资料查阅'}
      </Title>
      
      <Space style={{ marginBottom: 24, width: '100%' }} direction="vertical" size="middle">
        <Search
          placeholder="输入关键词搜索资料..."
          allowClear
          enterButton={<Space><SearchOutlined />搜索</Space>}
          size="large"
          value={searchKeyword}
          onSearch={handleSearch}
          onChange={(e) => setSearchKeyword(e.target.value)}
        />
        
        <Select
          placeholder="选择类型筛选"
          allowClear
          style={{ width: 200 }}
          onChange={handleTypeChange}
          value={type}
        >
          <Option value="document">文档</Option>
          <Option value="video">视频</Option>
          <Option value="pdf">PDF</Option>
          <Option value="ppt">PPT</Option>
          <Option value="exercise">习题</Option>
        </Select>
        
        {(searchKeyword || type) && (
          <Text type="secondary">
            {searchKeyword && <>关键词: "{searchKeyword}" </>}
            {type && <>类型: {typeLabels[type]} </>}
            共找到 {filteredResources.length} 个结果
            <a onClick={handleClearSearch} style={{ marginLeft: 12 }}>清除全部</a>
          </Text>
        )}
      </Space>
      
      <Spin spinning={loading}>
        {currentPageData.length > 0 ? (
          <>
            <List
              grid={{ gutter: [16, 16], xs: 1, sm: 2, md: 2, lg: 3, xl: 3, xxl: 4 }}
              dataSource={currentPageData}
              renderItem={(item) => (
                <List.Item>
                  <Card
                    hoverable
                    onClick={() => handleCardClick(item.id)}
                    cover={
                      <div style={{
                        position: 'relative',
                        height: 140,
                        overflow: 'hidden',
                        background: cardBackgrounds[item.type] || cardBackgrounds.default,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}>
                        {item.coverUrl ? (
                          <Image
                            alt={item.title}
                            src={item.coverUrl}
                            preview={false}
                            style={{
                              width: '100%',
                              height: '100%',
                              objectFit: 'cover',
                              transition: 'transform 0.3s ease'
                            }}
                          />
                        ) : (
                          <div style={{
                            fontSize: 40,
                            color: 'rgba(255,255,255,0.9)'
                          }}>
                            📄
                          </div>
                        )}
                        {/* 渐变遮罩 */}
                        <div style={{
                          position: 'absolute',
                          bottom: 0,
                          left: 0,
                          right: 0,
                          height: '50%',
                          background: 'linear-gradient(to top, rgba(0,0,0,0.3), transparent)',
                          pointerEvents: 'none'
                        }} />
                      </div>
                    }
                    style={{
                      borderRadius: 12,
                      border: 'none',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                      overflow: 'hidden'
                    }}
                    onMouseEnter={(e) => {
                      const card = e.currentTarget;
                      card.style.transform = 'translateY(-4px) scale(1.01)';
                      card.style.boxShadow = '0 12px 24px rgba(0,0,0,0.12)';
                      const img = card.querySelector('img');
                      if (img) {
                        img.style.transform = 'scale(1.05)';
                      }
                    }}
                    onMouseLeave={(e) => {
                      const card = e.currentTarget;
                      card.style.transform = 'translateY(0) scale(1)';
                      card.style.boxShadow = '0 4px 12px rgba(0,0,0,0.08)';
                      const img = card.querySelector('img');
                      if (img) {
                        img.style.transform = 'scale(1)';
                      }
                    }}
                    bodyStyle={{ padding: '16px' }}
                  >
                    <div style={{ marginBottom: 8 }}>
                      <Tag color={typeColors[item.type] || 'default'} style={{ marginBottom: 8, borderRadius: 4 }}>
                        {typeLabels[item.type] || item.type}
                      </Tag>
                    </div>
                    <Text strong style={{ fontSize: 14, display: 'block', marginBottom: 6, color: '#333' }} ellipsis={{ rows: 1 }}>
                      {item.title}
                    </Text>
                    <Text type="secondary" style={{ fontSize: 12, display: 'block', color: '#666' }} ellipsis={{ rows: 1 }}>
                      {item.description}
                    </Text>
                    <div style={{ 
                      marginTop: 12, 
                      paddingTop: 12, 
                      borderTop: '1px solid #f0f0f0',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      color: '#999',
                      fontSize: 12,
                      fontWeight: 500
                    }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        <span style={{ fontSize: 14 }}>👁️</span>
                        {item.viewCount || 0}
                      </span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        <span style={{ fontSize: 14 }}>⬇️</span>
                        {item.downloadCount || 0}
                      </span>
                    </div>
                  </Card>
                </List.Item>
              )}
            />
            <Pagination
              current={page}
              total={filteredResources.length}
              pageSize={pageSize}
              onChange={(p) => setPage(p)}
              style={{ marginTop: 24, textAlign: 'center' }}
            />
          </>
        ) : (
          <Empty 
            description={searchKeyword || type ? "未找到相关资料" : "暂无资料"}
          />
        )}
      </Spin>
    </div>
  )
}