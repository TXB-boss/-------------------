import { Card, Table, Button, Select, Spin, message, Empty, Tag, Space, Dropdown, MenuProps } from 'antd'
import { DownloadOutlined, PrinterOutlined, TrophyOutlined, DownOutlined, FileExcelOutlined, FilePdfOutlined } from '@ant-design/icons'
import { useState, useEffect } from 'react'
import { scoreApi } from '../../api'
import { useSelector } from 'react-redux'
import { RootState } from '../../store'

const { Option } = Select

export default function Transcript() {
  const userInfo = useSelector((state: RootState) => state.user.userInfo)
  const [loading, setLoading] = useState(false)
  const [transcript, setTranscript] = useState<any>(null)
  const [selectedSemester, setSelectedSemester] = useState<string | undefined>()

  const loadTranscript = async () => {
    setLoading(true)
    try {
      const res: any = await scoreApi.getTranscript({ semester: selectedSemester })
      if (res.code === 200) {
        setTranscript(res.data)
      }
    } catch (error) {
      message.error('加载成绩单失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadTranscript()
  }, [selectedSemester])

  const getScoreColor = (score: number, total: number) => {
    const ratio = score / total
    if (ratio >= 0.9) return '#52c41a'
    if (ratio >= 0.8) return '#1890ff'
    if (ratio >= 0.6) return '#faad14'
    return '#f5222d'
  }

  const getScoreTag = (score: number, total: number) => {
    const ratio = score / total
    if (ratio >= 0.9) return <Tag color="success">优秀</Tag>
    if (ratio >= 0.8) return <Tag color="blue">良好</Tag>
    if (ratio >= 0.6) return <Tag color="warning">及格</Tag>
    return <Tag color="error">不及格</Tag>
  }

  const columns = [
    { title: '名称', dataIndex: 'relationName', key: 'relationName', width: 200 },
    { title: '类型', dataIndex: 'type', key: 'type', width: 100, render: (type: number) => {
        const typeMap = { 1: '课程', 2: '作业', 3: '考试', 4: '实验', 5: '实训' }
        return typeMap[type as keyof typeof typeMap] || '未知'
      }
    },
    { title: '得分', dataIndex: 'score', key: 'score', width: 120, render: (score: number, record: any) => (
        <span style={{ color: getScoreColor(score, record.totalScore), fontWeight: 'bold', fontSize: 16 }}>
          {score}
        </span>
      )
    },
    { title: '满分', dataIndex: 'totalScore', key: 'totalScore', width: 100 },
    { title: '评级', key: 'grade', width: 100, render: (_: any, record: any) => getScoreTag(record.score, record.totalScore) },
    { title: '排名', dataIndex: 'rank', key: 'rank', width: 100, render: (rank: number) => rank ? `第${rank}名` : '-' },
    { title: '学期', dataIndex: 'semester', key: 'semester', width: 120 },
    { title: '评语', dataIndex: 'comment', key: 'comment', ellipsis: true }
  ]

  const handlePrint = () => {
    window.print()
  }

  const handleDownloadExcel = async () => {
    try {
      const res: any = await scoreApi.downloadTranscriptExcel({ semester: selectedSemester })
      const blob = new Blob([res.data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = '成绩单.xlsx'
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
      message.success('Excel 下载成功')
    } catch (error) {
      message.error('Excel 下载失败')
    }
  }

  const handleDownloadPdf = () => {
    message.info('PDF 下载功能开发中...')
  }

  const downloadItems: MenuProps['items'] = [
    {
      key: 'excel',
      icon: <FileExcelOutlined />,
      label: '下载 Excel',
      onClick: handleDownloadExcel
    },
    {
      key: 'pdf',
      icon: <FilePdfOutlined />,
      label: '下载 PDF',
      onClick: handleDownloadPdf
    }
  ]

  return (
    <div>
      <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>成绩单</h2>
        <Space>
          <Select
            style={{ width: 180 }}
            placeholder="选择学期"
            value={selectedSemester}
            onChange={setSelectedSemester}
            allowClear
          >
            <Option value="2024-1">2024-1 第一学期</Option>
            <Option value="2023-2">2023-2 第二学期</Option>
            <Option value="2023-1">2023-1 第一学期</Option>
          </Select>
          <Button icon={<PrinterOutlined />} onClick={handlePrint}>打印</Button>
          <Dropdown menu={{ items: downloadItems }} placement="bottomRight">
            <Button type="primary" icon={<DownloadOutlined />}>
              下载 <DownOutlined />
            </Button>
          </Dropdown>
        </Space>
      </div>

      <Spin spinning={loading}>
        {transcript && transcript.scores?.length > 0 ? (
          <>
            <Card style={{ marginBottom: 24 }}>
              <div style={{ textAlign: 'center', marginBottom: 24 }}>
                <h1 style={{ color: '#1890ff', marginBottom: 16 }}>
                  <TrophyOutlined /> 学生成绩单
                </h1>
                <div style={{ fontSize: 16, color: '#666' }}>
                  <Space size="large">
                    <span>姓名：{userInfo?.realName || '学生'}</span>
                    <span>学号：{userInfo?.studentNo || '-'}</span>
                    <span>专业：{userInfo?.major || '-'}</span>
                    <span>班级：{userInfo?.clazz || '-'}</span>
                  </Space>
                </div>
              </div>
            </Card>

            <Card>
              <Table
                dataSource={transcript.scores}
                columns={columns}
                rowKey="id"
                pagination={false}
                bordered
                summary={(pageData) => {
                  let totalScore = 0
                  let totalMaxScore = 0
                  pageData.forEach((item) => {
                    totalScore += item.score
                    totalMaxScore += item.totalScore
                  })
                  const avgScore = pageData.length > 0 ? (totalScore / pageData.length).toFixed(2) : 0
                  return (
                    <Table.Summary.Row>
                      <Table.Summary.Cell index={0} colSpan={2}>平均成绩</Table.Summary.Cell>
                      <Table.Summary.Cell index={2}>
                        <span style={{ fontWeight: 'bold', color: '#1890ff', fontSize: 16 }}>
                          {avgScore}
                        </span>
                      </Table.Summary.Cell>
                      <Table.Summary.Cell index={3}>-</Table.Summary.Cell>
                      <Table.Summary.Cell index={4}>-</Table.Summary.Cell>
                      <Table.Summary.Cell index={5}>-</Table.Summary.Cell>
                      <Table.Summary.Cell index={6}>-</Table.Summary.Cell>
                      <Table.Summary.Cell index={7}>-</Table.Summary.Cell>
                    </Table.Summary.Row>
                  )
                }}
              />
            </Card>
          </>
        ) : (
          <Empty description="暂无成绩单数据" />
        )}
      </Spin>
    </div>
  )
}
