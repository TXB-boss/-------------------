import { useState, useEffect } from 'react'
import { Tree, Spin, Empty, Typography } from 'antd'
import { resourceApi } from '../../api'
import { BookOutlined } from '@ant-design/icons'

const { Title } = Typography

export default function ResourcesKnowledgePoints() {
  const [treeData, setTreeData] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadKnowledgePoints()
  }, [])

  const loadKnowledgePoints = async () => {
    try {
      setLoading(true)
      const res: any = await resourceApi.getKnowledgePointTree()
      if (res.code === 200) {
        const formattedData = formatTreeData(res.data)
        setTreeData(formattedData)
      }
    } catch (error) {
      console.error('Failed to load knowledge points:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatTreeData = (data: any[]): any[] => {
    return data.map(item => ({
      title: item.name,
      key: item.id,
      icon: <BookOutlined />,
      children: item.children && item.children.length > 0 ? formatTreeData(item.children) : undefined
    }))
  }

  return (
    <div>
      <Title level={3}>知识点浏览</Title>
      <Spin spinning={loading}>
        {treeData.length > 0 ? (
          <Tree
            showIcon
            defaultExpandAll
            treeData={treeData}
          />
        ) : (
          <Empty description="暂无知识点" />
        )}
      </Spin>
    </div>
  )
}
