import { Card, Row, Col, Progress, Button, Tag, Space, Select, message, Empty, Spin } from 'antd'
import { HeartOutlined, HeartFilled, BookOutlined, PlayCircleOutlined } from '@ant-design/icons'
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { courseApi } from '../../api'

const { Option } = Select

export default function MyCourses() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [courses, setCourses] = useState<any[]>([])
  const [status, setStatus] = useState<number>(-1)
  const [pagination, setPagination] = useState({ current: 1, pageSize: 12, total: 0 })

  const loadCourses = async (page = 1, pageSize = 12) => {
    setLoading(true)
    try {
      const res: any = await courseApi.getMyCourses({ page, size: pageSize, status })
      if (res.code === 200) {
        setCourses(res.data.records || [])
        setPagination({
          current: res.data.current,
          pageSize: res.data.size,
          total: res.data.total
        })
      }
    } catch (error) {
      message.error('加载课程失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadCourses()
  }, [status])

  const handleToggleFavorite = async (course: any, e: React.MouseEvent) => {
    e.stopPropagation()
    try {
      const res: any = await courseApi.toggleFavorite(course.id, !course.isFavorite)
      if (res.code === 200) {
        message.success(res.data)
        loadCourses(pagination.current, pagination.pageSize)
      }
    } catch (error) {
      message.error('操作失败')
    }
  }

  const getStatusTag = (courseStatus: number) => {
    switch (courseStatus) {
      case 1:
        return <Tag color="blue">进行中</Tag>
      case 2:
        return <Tag color="default">已结束</Tag>
      default:
        return <Tag color="grey">未开始</Tag>
    }
  }

  return (
    <div>
      <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>我的课程</h2>
        <Select 
          style={{ width: 150 }} 
          value={status} 
          onChange={setStatus}
          placeholder="筛选课程"
        >
          <Option value={-1}>全部课程</Option>
          <Option value={1}>进行中</Option>
          <Option value={2}>已结束</Option>
          <Option value={-2}>已收藏</Option>
        </Select>
      </div>

      <Spin spinning={loading}>
        {courses.length > 0 ? (
          <Row gutter={[16, 16]}>
            {courses.map((course) => (
              <Col xs={24} sm={12} md={8} lg={6} key={course.id}>
                <Card
                  hoverable
                  cover={
                    <div style={{
                      height: 160,
                      background: course.coverUrl ? `url(${course.coverUrl}) center/cover` : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#fff',
                      fontSize: 48
                    }}>
                      <BookOutlined />
                    </div>
                  }
                  onClick={() => navigate(`/courses/${course.id}`)}
                  actions={[
                    course.isFavorite ? 
                      <HeartFilled style={{ color: '#ff4d4f' }} onClick={(e) => handleToggleFavorite(course, e)} /> :
                      <HeartOutlined onClick={(e) => handleToggleFavorite(course, e)} />
                  ]}
                >
                  <Card.Meta
                    title={
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: 16 }}>{course.name}</span>
                        {getStatusTag(course.status)}
                      </div>
                    }
                    description={
                      <div>
                        <p style={{ marginBottom: 8, color: '#666' }}>
                          {course.teacherName} · {course.semester}
                        </p>
                        <Progress percent={course.progress || 0} size="small" style={{ marginBottom: 8 }} />
                        <Space>
                          <Button 
                            type="primary" 
                            size="small"
                            icon={<PlayCircleOutlined />}
                            onClick={(e) => {
                              e.stopPropagation()
                              navigate(`/courses/${course.id}/learn`)
                            }}
                          >
                            开始学习
                          </Button>
                          <Button 
                            size="small"
                            onClick={(e) => {
                              e.stopPropagation()
                              navigate(`/courses/${course.id}`)
                            }}
                          >
                            课程详情
                          </Button>
                        </Space>
                      </div>
                    }
                  />
                </Card>
              </Col>
            ))}
          </Row>
        ) : (
          <Empty description="暂无课程" />
        )}
      </Spin>
    </div>
  )
}
