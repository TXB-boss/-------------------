import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { 
  Card, 
  Typography, 
  Button, 
  Space, 
  Spin, 
  Tabs, 
  List, 
  Tag, 
  Form, 
  Input, 
  InputNumber, 
  Modal, 
  message,
  Divider,
  Descriptions,
  Timeline,
  Upload,
  Progress
} from 'antd'
import { 
  ArrowLeftOutlined, 
  TeamOutlined, 
  FileTextOutlined, 
  RiseOutlined, 
  CheckCircleOutlined,
  PlusOutlined,
  UploadOutlined,
  UserAddOutlined,
  SendOutlined
} from '@ant-design/icons'
import { trainingApi } from '../../api'

const { Title, Paragraph, Text } = Typography
const { TextArea } = Input

export default function TrainingDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [training, setTraining] = useState<any>(null)
  const [myTeam, setMyTeam] = useState<any>(null)
  const [teams, setTeams] = useState<any[]>([])
  const [documents, setDocuments] = useState<any[]>([])
  const [progressList, setProgressList] = useState<any[]>([])
  const [submission, setSubmission] = useState<any>(null)
  const [teamMembers, setTeamMembers] = useState<any[]>([])
  
  const [createTeamModal, setCreateTeamModal] = useState(false)
  const [progressModal, setProgressModal] = useState(false)
  const [uploadModal, setUploadModal] = useState(false)
  const [submitModal, setSubmitModal] = useState(false)
  const [form] = Form.useForm()

  useEffect(() => {
    if (id) {
      loadTrainingDetail()
    }
  }, [id])

  const loadTrainingDetail = async () => {
    try {
      setLoading(true)
      
      // 加载实训详情和团队列表（必须加载）
      const trainingRes = await trainingApi.getTrainingDetail(Number(id))
      const teamsRes = await trainingApi.getTeamList(Number(id))
      
      if (trainingRes.code === 200) {
        setTraining(trainingRes.data)
      }
      if (teamsRes.code === 200) {
        setTeams(teamsRes.data || [])
      }
      
      // 尝试加载我的团队（可能失败，不影响页面）
      try {
        const myTeamRes = await trainingApi.getMyTeam(Number(id))
        if (myTeamRes.code === 200 && myTeamRes.data) {
          setMyTeam(myTeamRes.data)
          loadTeamData(myTeamRes.data.id)
        }
      } catch (e) {
        // 用户没有加入团队是正常情况，不显示错误
        console.log('User has not joined a team yet')
      }
      
    } catch (error) {
      console.error('Failed to load training detail:', error)
      message.error('加载实训详情失败')
    } finally {
      setLoading(false)
    }
  }

  const loadTeamData = async (teamId: number) => {
    try {
      const [docsRes, progressRes, membersRes, submissionRes] = await Promise.all([
        trainingApi.getTeamDocuments(Number(id), teamId),
        trainingApi.getTeamProgress(Number(id), teamId),
        trainingApi.getTeamMembers(teamId),
        trainingApi.getMySubmission(Number(id), teamId)
      ])
      
      if (docsRes.code === 200) {
        setDocuments(docsRes.data || [])
      }
      if (progressRes.code === 200) {
        setProgressList(progressRes.data || [])
      }
      if (membersRes.code === 200) {
        setTeamMembers(membersRes.data || [])
      }
      if (submissionRes.code === 200) {
        setSubmission(submissionRes.data)
      }
    } catch (error) {
      console.error('Failed to load team data:', error)
    }
  }

  const handleCreateTeam = async (values: any) => {
    try {
      const res = await trainingApi.createTeam(Number(id), values)
      if (res.code === 200) {
        message.success('创建团队成功')
        setCreateTeamModal(false)
        form.resetFields()
        loadTrainingDetail()
      }
    } catch (error) {
      message.error('创建团队失败')
    }
  }

  const handleJoinTeam = async (teamId: number) => {
    try {
      const res = await trainingApi.joinTeam(teamId)
      if (res.code === 200) {
        message.success('加入团队成功')
        loadTrainingDetail()
      }
    } catch (error) {
      message.error('加入团队失败')
    }
  }

  const handleUploadDocument = async (values: any) => {
    try {
      const res = await trainingApi.uploadDocument(Number(id), myTeam.id, values)
      if (res.code === 200) {
        message.success('上传文档成功')
        setUploadModal(false)
        form.resetFields()
        loadTeamData(myTeam.id)
      }
    } catch (error) {
      message.error('上传文档失败')
    }
  }

  const handleUpdateProgress = async (values: any) => {
    try {
      const res = await trainingApi.updateProgress(Number(id), myTeam.id, values)
      if (res.code === 200) {
        message.success('更新进度成功')
        setProgressModal(false)
        form.resetFields()
        loadTeamData(myTeam.id)
      }
    } catch (error) {
      message.error('更新进度失败')
    }
  }

  const handleSubmitReport = async (values: any) => {
    try {
      const res = await trainingApi.submitReport(Number(id), myTeam.id, values)
      if (res.code === 200) {
        message.success('提交报告成功')
        setSubmitModal(false)
        form.resetFields()
        loadTeamData(myTeam.id)
      }
    } catch (error) {
      message.error('提交报告失败')
    }
  }

  const renderOverview = () => (
    <Card>
      <Descriptions column={1} bordered>
        <Descriptions.Item label="实训名称">{training?.name}</Descriptions.Item>
        <Descriptions.Item label="实训描述">{training?.description}</Descriptions.Item>
        <Descriptions.Item label="实训任务">
          <Paragraph>{training?.tasks}</Paragraph>
        </Descriptions.Item>
        <Descriptions.Item label="实训周期">{training?.period}</Descriptions.Item>
        <Descriptions.Item label="团队人数">
          {training?.teamMinSize} - {training?.teamMaxSize} 人
        </Descriptions.Item>
        <Descriptions.Item label="满分">{training?.totalScore}</Descriptions.Item>
        <Descriptions.Item label="开始时间">
          {training?.startTime ? new Date(training.startTime).toLocaleString() : '-'}
        </Descriptions.Item>
        <Descriptions.Item label="结束时间">
          {training?.endTime ? new Date(training.endTime).toLocaleString() : '-'}
        </Descriptions.Item>
      </Descriptions>
    </Card>
  )

  const renderTeams = () => (
    <Space direction="vertical" size="large" style={{ width: '100%' }}>
      {!myTeam ? (
        <Card>
          <div style={{ textAlign: 'center', padding: '40px' }}>
            <TeamOutlined style={{ fontSize: 48, color: '#1890ff', marginBottom: 16 }} />
            <Title level={4}>你还没有加入任何团队</Title>
            <Space>
              <Button type="primary" size="large" icon={<PlusOutlined />} onClick={() => setCreateTeamModal(true)}>
                创建团队
              </Button>
              <Button size="large" icon={<UserAddOutlined />} onClick={() => message.info('点击下方团队加入')}>
                选择加入团队
              </Button>
            </Space>
          </div>
        </Card>
      ) : (
        <Card title="我的团队" extra={<Tag color="blue">已加入</Tag>}>
          <Descriptions column={2}>
            <Descriptions.Item label="团队名称">{myTeam?.name}</Descriptions.Item>
            <Descriptions.Item label="团队描述">{myTeam?.description}</Descriptions.Item>
            <Descriptions.Item label="队长">ID: {myTeam?.leaderId}</Descriptions.Item>
          </Descriptions>
          <Divider />
          <Title level={5}>团队成员</Title>
          <List
            dataSource={teamMembers}
            renderItem={(member) => (
              <List.Item>
                <Tag color={member.role === 'leader' ? 'blue' : 'green'}>
                  {member.role === 'leader' ? '队长' : '成员'}
                </Tag>
                <Text>用户ID: {member.userId}</Text>
                <Text type="secondary" style={{ marginLeft: 'auto' }}>
                  加入时间: {new Date(member.joinTime).toLocaleString()}
                </Text>
              </List.Item>
            )}
          />
        </Card>
      )}

      <Card title="所有团队">
        <List
          grid={{ gutter: 16, column: 1, md: 2, lg: 3 }}
          dataSource={teams}
          renderItem={(team) => (
            <List.Item>
              <Card
                title={team.name}
                actions={
                  myTeam?.id === team.id ? [
                    <Tag color="green">已加入</Tag>
                  ] : [
                    <Button type="primary" onClick={() => handleJoinTeam(team.id)}>
                      加入团队
                    </Button>
                  ]
                }
              >
                <Paragraph ellipsis={{ rows: 2 }}>{team.description}</Paragraph>
                <Text type="secondary">
                  队长: ID {team.leaderId}
                </Text>
              </Card>
            </List.Item>
          )}
        />
      </Card>
    </Space>
  )

  const renderDocuments = () => (
    <Space direction="vertical" style={{ width: '100%' }}>
      {myTeam && (
        <Card>
          <Button type="primary" icon={<UploadOutlined />} onClick={() => setUploadModal(true)}>
            上传文档
          </Button>
        </Card>
      )}
      <Card title="团队文档">
        <List
          dataSource={documents}
          renderItem={(doc) => (
            <List.Item
              actions={[
                <Tag color="blue">{doc.type}</Tag>,
                doc.fileUrl && <Button type="link" href={doc.fileUrl} target="_blank">下载</Button>
              ]}
            >
              <List.Item.Meta
                avatar={<FileTextOutlined style={{ fontSize: 24 }} />}
                title={doc.name}
                description={
                  <Space>
                    <Text type="secondary">{doc.description}</Text>
                    <Text type="secondary">大小: {doc.fileSize} bytes</Text>
                  </Space>
                }
              />
            </List.Item>
          )}
        />
      </Card>
    </Space>
  )

  const renderProgress = () => (
    <Space direction="vertical" style={{ width: '100%' }}>
      {myTeam && (
        <Card>
          <Button type="primary" icon={<RiseOutlined />} onClick={() => setProgressModal(true)}>
            更新进度
          </Button>
        </Card>
      )}
      <Card title="进度记录">
        {progressList.length > 0 ? (
          <Timeline
            mode="left"
            items={progressList.map((p) => ({
              color: p.progressPercent >= 100 ? 'green' : 'blue',
              children: (
                <div>
                  <div style={{ fontWeight: 'bold' }}>{p.stage}</div>
                  <div>{p.description}</div>
                  <Progress percent={p.progressPercent} size="small" style={{ marginTop: 8 }} />
                  <div style={{ color: '#999', marginTop: 4, fontSize: 12 }}>
                    {new Date(p.createTime).toLocaleString()}
                  </div>
                </div>
              ),
            }))}
          />
        ) : (
          <div style={{ textAlign: 'center', padding: '40px' }}>
            <Text type="secondary">暂无进度记录</Text>
          </div>
        )}
      </Card>
    </Space>
  )

  const renderSubmission = () => (
    <Space direction="vertical" style={{ width: '100%' }}>
      {myTeam && (
        <Card>
          {!submission || submission.status === 0 ? (
            <Button type="primary" icon={<SendOutlined />} onClick={() => setSubmitModal(true)}>
              提交实训报告
            </Button>
          ) : (
            <Tag color="blue">已提交</Tag>
          )}
        </Card>
      )}
      {submission && (
        <Card title="我的提交">
          <Descriptions column={1} bordered>
            <Descriptions.Item label="状态">
              <Tag color={submission.status === 0 ? 'default' : submission.status === 1 ? 'blue' : 'green'}>
                {submission.status === 0 ? '未提交' : submission.status === 1 ? '已提交' : '已批改'}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="报告内容">
              <Paragraph>{submission.reportContent}</Paragraph>
            </Descriptions.Item>
            {submission.reportUrl && (
              <Descriptions.Item label="报告文件">
                <Button type="link" href={submission.reportUrl} target="_blank">
                  查看/下载
                </Button>
              </Descriptions.Item>
            )}
            {submission.demoUrl && (
              <Descriptions.Item label="演示链接">
                <Button type="link" href={submission.demoUrl} target="_blank">
                  访问
                </Button>
              </Descriptions.Item>
            )}
            <Descriptions.Item label="提交时间">
              {submission.submitTime ? new Date(submission.submitTime).toLocaleString() : '-'}
            </Descriptions.Item>
            {submission.score !== null && (
              <Descriptions.Item label="得分" labelStyle={{ color: '#52c41a' }}>
                <Text strong style={{ color: '#52c41a', fontSize: 20 }}>{submission.score}</Text>
              </Descriptions.Item>
            )}
            {submission.comment && (
              <Descriptions.Item label="评语">
                <Paragraph>{submission.comment}</Paragraph>
              </Descriptions.Item>
            )}
          </Descriptions>
        </Card>
      )}
    </Space>
  )

  const tabItems = [
    { key: 'overview', label: '实训概述', children: renderOverview() },
    { key: 'teams', label: '团队管理', children: renderTeams() },
    { key: 'documents', label: '文档管理', children: renderDocuments() },
    { key: 'progress', label: '进度记录', children: renderProgress() },
    { key: 'submission', label: '报告提交', children: renderSubmission() },
  ]

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto' }}>
      <div style={{ marginBottom: 24 }}>
        <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/training')}>
          返回实训列表
        </Button>
      </div>

      <Spin spinning={loading}>
        {training && (
          <>
            <Title level={2}>{training.name}</Title>
            <Tabs items={tabItems} />
          </>
        )}
      </Spin>

      {/* 创建团队 Modal */}
      <Modal title="创建团队" open={createTeamModal} onOk={() => form.submit()} onCancel={() => setCreateTeamModal(false)}>
        <Form form={form} onFinish={handleCreateTeam} layout="vertical">
          <Form.Item name="teamName" label="团队名称" rules={[{ required: true }]}>
            <Input placeholder="请输入团队名称" />
          </Form.Item>
          <Form.Item name="description" label="团队描述">
            <TextArea rows={4} placeholder="请输入团队描述" />
          </Form.Item>
        </Form>
      </Modal>

      {/* 上传文档 Modal */}
      <Modal title="上传文档" open={uploadModal} onOk={() => form.submit()} onCancel={() => setUploadModal(false)}>
        <Form form={form} onFinish={handleUploadDocument} layout="vertical">
          <Form.Item name="type" label="文档类型" rules={[{ required: true }]}>
            <Input placeholder="如: 需求文档、设计文档、总结报告等" />
          </Form.Item>
          <Form.Item name="name" label="文档名称" rules={[{ required: true }]}>
            <Input placeholder="请输入文档名称" />
          </Form.Item>
          <Form.Item name="fileUrl" label="文件链接" rules={[{ required: true }]}>
            <Input placeholder="请输入文件下载链接" />
          </Form.Item>
          <Form.Item name="fileSize" label="文件大小(字节)" rules={[{ required: true }]}>
            <InputNumber style={{ width: '100%' }} placeholder="请输入文件大小" />
          </Form.Item>
          <Form.Item name="description" label="文档描述">
            <TextArea rows={3} placeholder="请输入文档描述" />
          </Form.Item>
        </Form>
      </Modal>

      {/* 更新进度 Modal */}
      <Modal title="更新进度" open={progressModal} onOk={() => form.submit()} onCancel={() => setProgressModal(false)}>
        <Form form={form} onFinish={handleUpdateProgress} layout="vertical">
          <Form.Item name="stage" label="当前阶段" rules={[{ required: true }]}>
            <Input placeholder="如: 需求分析、开发阶段、测试阶段等" />
          </Form.Item>
          <Form.Item name="description" label="进度描述" rules={[{ required: true }]}>
            <TextArea rows={4} placeholder="请描述当前进度" />
          </Form.Item>
          <Form.Item name="progressPercent" label="完成百分比" rules={[{ required: true }]}>
            <InputNumber min={0} max={100} style={{ width: '100%' }} placeholder="请输入百分比" addonAfter="%" />
          </Form.Item>
        </Form>
      </Modal>

      {/* 提交报告 Modal */}
      <Modal title="提交实训报告" open={submitModal} onOk={() => form.submit()} onCancel={() => setSubmitModal(false)}>
        <Form form={form} onFinish={handleSubmitReport} layout="vertical">
          <Form.Item name="reportUrl" label="报告文件链接">
            <Input placeholder="请输入报告文件下载链接" />
          </Form.Item>
          <Form.Item name="reportContent" label="报告内容">
            <TextArea rows={6} placeholder="请输入报告内容" />
          </Form.Item>
          <Form.Item name="demoUrl" label="演示链接">
            <Input placeholder="请输入项目演示链接(可选)" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
