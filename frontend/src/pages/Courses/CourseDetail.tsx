import { Tabs, Descriptions, Card, Button, Space, Tag, Divider, Spin, message } from 'antd'
import { PlayCircleOutlined } from '@ant-design/icons'
import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { courseApi, learningApi } from '../../api'

export default function CourseDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [course, setCourse] = useState<any>(null)
  const [chapters, setChapters] = useState<any[]>([])
  const [progress, setProgress] = useState<any>(null)

  const loadData = async () => {
    setLoading(true)
    try {
      const [courseRes, chaptersRes, progressRes] = await Promise.all([
        courseApi.getCourseDetail(Number(id)),
        courseApi.getChapters(Number(id)),
        learningApi.getCourseProgress(Number(id))
      ])
      
      if ((courseRes as any).code === 200) {
        setCourse((courseRes as any).data)
      }
      if ((chaptersRes as any).code === 200) {
        setChapters((chaptersRes as any).data)
      }
      if ((progressRes as any).code === 200) {
        setProgress((progressRes as any).data)
      }
    } catch (error) {
      message.error('加载课程详情失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (id) {
      loadData()
    }
  }, [id])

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

  const getTabItems = () => [
    {
      key: '1',
      label: '课程介绍',
      children: (
        <Card>
          <Descriptions column={2}>
            <Descriptions.Item label="课程编码">{course?.courseCode}</Descriptions.Item>
            <Descriptions.Item label="授课教师">{course?.teacherName}</Descriptions.Item>
            <Descriptions.Item label="学分">{course?.credit}</Descriptions.Item>
            <Descriptions.Item label="学时">{course?.totalHours}</Descriptions.Item>
            <Descriptions.Item label="学期">{course?.semester}</Descriptions.Item>
            <Descriptions.Item label="课程状态">{course?.status === 1 ? '进行中' : '已结束'}</Descriptions.Item>
          </Descriptions>
          <Divider />
          <h3>课程简介</h3>
          <p>{course?.description || '暂无简介'}</p>
        </Card>
      )
    },
    {
      key: '2',
      label: '课程大纲',
      children: (
        <Card>
          {chapters.length > 0 ? (
            chapters.map((chapter, index) => (
              <div key={chapter.id} style={{ marginBottom: 16 }}>
                <div style={{ 
                  fontWeight: 'bold', 
                  fontSize: 16, 
                  marginBottom: 8,
                  padding: '8px 12px',
                  background: '#f5f5f5',
                  borderRadius: 4
                }}>
                  第 {index + 1} 章：{chapter.title}
                </div>
                {chapter.description && (
                  <p style={{ color: '#666', marginBottom: 8 }}>{chapter.description}</p>
                )}
                {chapter.sections && chapter.sections.length > 0 && (
                  <ul style={{ paddingLeft: 24 }}>
                    {chapter.sections.map((section: any) => (
                      <li key={section.id} style={{ marginBottom: 4 }}>
                        {section.title} ({section.duration || 0} 分钟)
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))
          ) : (
            <div style={{ textAlign: 'center', padding: 48 }}>暂无章节</div>
          )}
        </Card>
      )
    },
    {
      key: '3',
      label: '学习进度',
      children: (
        <Card>
          {progress ? (
            <div>
              <Descriptions column={2}>
                <Descriptions.Item label="总章节数">{progress.totalSections}</Descriptions.Item>
                <Descriptions.Item label="已完成">{progress.completedSections}</Descriptions.Item>
                <Descriptions.Item label="完成率">{progress.progressPercent}%</Descriptions.Item>
                <Descriptions.Item label="学习时长">{Math.floor(progress.totalWatchDuration / 60)} 分钟</Descriptions.Item>
              </Descriptions>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: 48 }}>暂无学习记录</div>
          )}
        </Card>
      )
    }
  ]

  return (
    <Spin spinning={loading}>
      <div>
        {course && (
          <>
            <div style={{
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              padding: 32,
              borderRadius: 8,
              color: '#fff',
              marginBottom: 24
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <h1 style={{ color: '#fff', marginBottom: 16 }}>{course.name}</h1>
                  <Space>
                    <Tag color="blue">{course.teacherName}</Tag>
                    <Tag color="green">{course.semester}</Tag>
                    <Tag color="orange">{course.credit} 学分</Tag>
                    {getStatusTag(course.status)}
                  </Space>
                </div>
                <Button 
                  type="primary" 
                  size="large"
                  icon={<PlayCircleOutlined />}
                  onClick={() => navigate(`/courses/${id}/learn`)}
                >
                  开始学习
                </Button>
              </div>
            </div>

            <Tabs defaultActiveKey="1" items={getTabItems()} />
          </>
        )}
      </div>
    </Spin>
  )
}
