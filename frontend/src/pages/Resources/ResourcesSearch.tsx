import { useState } from 'react'
import { Input, List, Card, Pagination, Spin, Empty, Typography, Tag, Space } from 'antd'
import { resourceApi } from '../../api'
import { FileTextOutlined, VideoCameraOutlined, FilePdfOutlined, FileWordOutlined } from '@ant-design/icons'

const { Title } = Typography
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
  ppt: 'PPT'
}

export default function ResourcesSearch() {
  const [resources, setResources] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [keyword, setKeyword] = useState('')
  const [hasSearched, setHasSearched] = useState(false)

  const handleSearch = async (value: string) => {
    if (!value.trim()) return
    setKeyword(value)
    setPage(1)
    doSearch(value, 1)
  }

  const doSearch = async (kw: string, p: number) => {
    try {
      setLoading(true)
      setHasSearched(true)
      const res: any = await resourceApi.searchResources(kw, p, 10)
      if (res.code === 200) {
        setResources(res.data.records || [])
        setTotal(res.data.total || 0)
      }
    } catch (error) {
      console.error('Search failed:', error)
    } finally {
      setLoading(false)
    }
  }

  const handlePageChange = (p: number) => {
    setPage(p)
    doSearch(keyword, p)
  }

  return (
    <div>
      <Title level={3}>全文检索</Title>
      <Search
        placeholder="输入关键词搜索资料"
        allowClear
        enterButton="搜索"
        size="large"
        onSearch={handleSearch}
        style={{ marginBottom: 24 }}
      />
      <Spin spinning={loading}>
        {hasSearched ? (
          resources.length > 0 ? (
            <>
              <List
                grid={{ gutter: 16, column: 1, md: 2, lg: 3 }}
                dataSource={resources}
                renderItem={(item) => (
                  <List.Item>
                    <Card
                      hoverable
                      cover={item.coverUrl ? <img alt={item.title} src={item.coverUrl} /> : null}
                      actions={[
                        <Space>
                          <span>浏览: {item.viewCount || 0}</span>
                          <span>下载: {item.downloadCount || 0}</span>
                        </Space>
                      ]}
                    >
                      <Card.Meta
                        avatar={typeIcons[item.type] || typeIcons.default}
                        title={item.title}
                        description={
                          <div>
                            <p style={{ margin: 0 }}>{item.description}</p>
                            {item.type && <Tag color="blue">{typeLabels[item.type] || item.type}</Tag>}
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
                onChange={handlePageChange}
                style={{ marginTop: 16, textAlign: 'center' }}
              />
            </>
          ) : (
            <Empty description="未找到相关资料" />
          )
        ) : (
          <Empty description="请输入关键词进行搜索" />
        )}
      </Spin>
    </div>
  )
}
