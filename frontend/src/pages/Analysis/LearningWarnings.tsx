import { useState, useEffect } from 'react'
import { 
  Card, Row, Col, Typography, Spin, Empty, Button, Space, Tag, List, message, Badge
} from 'antd'
import { 
  WarningOutlined, CheckCircleOutlined, ClockCircleOutlined, ThunderboltOutlined
} from '@ant-design/icons'
import { analysisApi } from '../../api'

const { Title, Text } = Typography

export default function LearningWarnings() {
  const [loading, setLoading] = useState(true)
  const [warnings, setWarnings] = useState<any[]>([])

  useEffect(() => {
    loadWarnings()
  }, [])

  const loadWarnings = async () => {
    try {
      setLoading(true)
      const res: any = await analysisApi.getLearningWarnings()
      if (res.code === 200) {
        setWarnings(res.data || [])
      }
    } catch (error) {
      console.error('Failed to load warnings:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleWarning = async (id: number) => {
    try {
      const res: any = await analysisApi.handleWarning(id)
      if (res.code === 200) {
        message.success('已标记为已处理')
        loadWarnings()
      }
    } catch (error) {
      message.error('处理失败')
    }
  }

  const getTypeColor = (type: number) => {
    switch (type) {
      case 1: return 'red'
      case 2: return 'orange'
      default: return 'blue'
    }
  }

  const getTypeText = (type: number) => {
    switch (type) {
      case 1: return '进度滞后'
      case 2: return '练习不足'
      default: return '学习提醒'
    }
  }

  const getLevelColor = (level: number) => {
    switch (level) {
      case 1: return 'high'
      case 2: return 'medium'
      default: return 'default'
    }
  }

  const getLevelText = (level: number) => {
    switch (level) {
      case 1: return '高'
      case 2: return '中'
      default: return '低'
    }
  }

  return (
    <div style={{ padding: '0 0 24px 0' }}>
      <div style={{ 
        background: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)', 
        padding: '32px 24px', 
        borderRadius: '16px',
        marginBottom: '24px',
        color: 'white'
      }}>
        <Title level={3} style={{ color: 'white', margin: 0 }}>
          <WarningOutlined style={{ marginRight: '12px' }} />
          学习警告
        </Title>
        <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: '14px' }}>
          及时了解学习中的问题，及时调整学习计划
        </Text>
      </div>

      <Spin spinning={loading}>
        <Row gutter={[16, 16]} style={{ marginBottom: '16px' }}>
          <Col xs={24} sm={12} lg={8}>
            <Card style={{ borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', border: 'none', textAlign: 'center' }}>
              <WarningOutlined style={{ fontSize: '32px', color: '#f5222d' }} />
              <div style={{ fontSize: '24px', fontWeight: 600, margin: '8px 0' }}>
                {warnings.filter(w => !w.isHandled && w.level === 1).length}
              </div>
              <Text type="secondary">待处理高优先级</Text>
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={8}>
            <Card style={{ borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', border: 'none', textAlign: 'center' }}>
              <ClockCircleOutlined style={{ fontSize: '32px', color: '#faad14' }} />
              <div style={{ fontSize: '24px', fontWeight: 600, margin: '8px 0' }}>
                {warnings.filter(w => !w.isHandled).length}
              </div>
              <Text type="secondary">待处理警告</Text>
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={8}>
            <Card style={{ borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', border: 'none', textAlign: 'center' }}>
              <CheckCircleOutlined style={{ fontSize: '32px', color: '#52c41a' }} />
              <div style={{ fontSize: '24px', fontWeight: 600, margin: '8px 0' }}>
                {warnings.filter(w => w.isHandled).length}
              </div>
              <Text type="secondary">已处理警告</Text>
            </Card>
          </Col>
        </Row>

        {warnings.length > 0 ? (
          <List
            grid={{ gutter: 16, xs: 1, sm: 1, md: 1, lg: 1, xl: 1 }}
            dataSource={warnings}
            renderItem={(warning) => (
              <List.Item>
                <Card
                  style={{ 
                    borderRadius: '12px', 
                    boxShadow: '0 2px 8px rgba(0,0,0,0.06)', 
                    border: 'none'
                  }}
                  actions={!warning.isHandled ? [
                    <Button type="primary" onClick={() => handleWarning(warning.id)}>
                      标记已处理
                    </Button>
                  ] : []}
                >
                  <div style={{ display: 'flex', alignItems: 'flex-start' }}>
                    <div style={{ 
                      width: '48px', 
                      height: '48px', 
                      borderRadius: '12px', 
                      background: warning.isHandled 
                        ? 'linear-gradient(135deg, #d9d9d9 0%, #bfbfbf 100%)'
                        : 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'white',
                      fontSize: '20px',
                      marginRight: '12px'
                    }}>
                      <WarningOutlined />
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '8px' }}>
                        <Title level={4} style={{ margin: 0, marginRight: '12px' }}>{warning.title}</Title>
                        <Badge 
                          status={warning.isHandled ? 'default' : 'error'} 
                          text={
                            <>
                              <Tag color={getTypeColor(warning.type)} style={{ marginRight: '8px' }}>
                                {getTypeText(warning.type)}
                              </Tag>
                              <Tag color={getLevelColor(warning.level)}>
                                优先级: {getLevelText(warning.level)}
                              </Tag>
                            </>
                          }
                        />
                      </div>
                      {warning.content && (
                        <Text type="secondary" style={{ display: 'block', marginBottom: '8px' }}>
                          {warning.content}
                        </Text>
                      )}
                      <Space style={{ fontSize: '12px', color: '#8c8c8c' }}>
                        <Text type="secondary">创建时间: {warning.createTime}</Text>
                        {warning.isHandled && warning.handledAt && (
                          <Text type="secondary">处理时间: {warning.handledAt}</Text>
                        )}
                      </Space>
                    </div>
                  </div>
                </Card>
              </List.Item>
            )}
          />
        ) : (
          <Card style={{ borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', border: 'none' }}>
            <Empty description="暂无学习警告，继续保持！" />
          </Card>
        )}
      </Spin>
    </div>
  )
}
