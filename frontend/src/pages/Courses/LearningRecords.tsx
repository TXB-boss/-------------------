import { Card, Table, Space, Button, Select, DatePicker, message, Spin } from 'antd'
import { DownloadOutlined, ArrowLeftOutlined } from '@ant-design/icons'
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { learningApi, courseApi } from '../../api'
import type { ColumnsType } from 'antd/es/table'

const { RangePicker } = DatePicker
const { Option } = Select

interface LearningRecord {
  id: number
  courseId: number
  sectionId: number
  behaviorType: string
  duration: number
  createTime: string
  details: string
}

export default function LearningRecords() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [records, setRecords] = useState<LearningRecord[]>([])
  const [courses, setCourses] = useState<any[]>([])
  const [selectedCourse, setSelectedCourse] = useState<number | null>(null)
  const [dateRange, setDateRange] = useState<any>(null)
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 })

  const loadCourses = async () => {
    try {
      const res: any = await courseApi.getMyCourses({ page: 1, size: 100 })
      if (res.code === 200) {
        setCourses(res.data.records || [])
      }
    } catch (error) {
      message.error('加载课程失败')
    }
  }

  const loadRecords = async (page = 1, pageSize = 10) => {
    setLoading(true)
    try {
      const params: any = { page, size: pageSize }
      if (selectedCourse) {
        params.courseId = selectedCourse
      }
      if (dateRange && dateRange.length === 2) {
        params.startTime = dateRange[0].format('YYYY-MM-DD HH:mm:ss')
        params.endTime = dateRange[1].format('YYYY-MM-DD HH:mm:ss')
      }
      
      const res: any = await learningApi.getLearningRecords(params)
      if (res.code === 200) {
        setRecords(res.data.records || [])
        setPagination({
          current: res.data.current,
          pageSize: res.data.size,
          total: res.data.total
        })
      }
    } catch (error) {
      message.error('加载学习记录失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadCourses()
  }, [])

  useEffect(() => {
    loadRecords()
  }, [selectedCourse, dateRange])

  const handleExport = async () => {
    try {
      const params: any = {}
      if (selectedCourse) {
        params.courseId = selectedCourse
      }
      if (dateRange && dateRange.length === 2) {
        params.startTime = dateRange[0].format('YYYY-MM-DD HH:mm:ss')
        params.endTime = dateRange[1].format('YYYY-MM-DD HH:mm:ss')
      }
      const res: any = await learningApi.exportRecords(params)
      const blob = new Blob([res.data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = '学习记录.xlsx'
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
      message.success('导出成功')
    } catch (error) {
      message.error('导出失败')
    }
  }

  const getActionTypeText = (type: string) => {
    const map: Record<string, string> = {
      'enter': '进入学习',
      'leave': '退出学习',
      'progress': '学习进度',
      'complete': '完成学习'
    }
    return map[type] || type
  }

  const getCourseName = (courseId: number) => {
    const course = courses.find((c) => c.id === courseId)
    return course?.name || '-'
  }

  const columns: ColumnsType<LearningRecord> = [
    {
      title: '课程',
      dataIndex: 'courseId',
      key: 'courseId',
      render: (courseId) => getCourseName(courseId)
    },
    {
      title: '操作类型',
      dataIndex: 'behaviorType',
      key: 'behaviorType',
      render: (type) => getActionTypeText(type)
    },
    {
      title: '学习时长',
      dataIndex: 'duration',
      key: 'duration',
      render: (duration) => duration ? `${duration} 秒` : '-'
    },
    {
      title: '学习时间',
      dataIndex: 'createTime',
      key: 'createTime'
    },
    {
      title: '详情',
      dataIndex: 'details',
      key: 'details',
      render: (details) => details || '-'
    }
  ]

  return (
    <div>
      <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ margin: 0 }}>学习记录</h2>
        <Button 
          type="primary" 
          icon={<DownloadOutlined />}
          onClick={handleExport}
        >
          导出记录
        </Button>
      </div>

      <Card style={{ marginBottom: 16 }}>
        <Space>
          <Select
            style={{ width: 200 }}
            placeholder="选择课程"
            allowClear
            value={selectedCourse}
            onChange={setSelectedCourse}
          >
            {courses.map((course) => (
              <Option key={course.id} value={course.id}>
                {course.name}
              </Option>
            ))}
          </Select>
          <RangePicker
            showTime
            onChange={setDateRange}
          />
          <Button onClick={() => {
            setSelectedCourse(null)
            setDateRange(null)
          }}>
            重置
          </Button>
        </Space>
      </Card>

      <Card>
        <Spin spinning={loading}>
          <Table
            columns={columns}
            dataSource={records}
            rowKey="id"
            pagination={{
              ...pagination,
              showSizeChanger: true,
              showQuickJumper: true,
              showTotal: (total) => `共 ${total} 条记录`,
              onChange: (page, pageSize) => loadRecords(page, pageSize)
            }}
          />
        </Spin>
      </Card>
    </div>
  )
}
