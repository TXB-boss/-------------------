import { useState } from 'react'
import { Form, Input, Select, Card, Typography, Button, Space, message } from 'antd'
import { ArrowLeftOutlined, TeamOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { studyGroupApi } from '../../api'

const { Title } = Typography
const { TextArea } = Input
const { Option } = Select

export default function GroupCreate() {
  const navigate = useNavigate()
  const [form] = Form.useForm()
  const [submitting, setSubmitting] = useState(false)

  const onFinish = async (values: any) => {
    try {
      setSubmitting(true)
      const res = await studyGroupApi.createGroup(values)
      if (res.code === 200) {
        message.success('创建成功！')
        navigate(`/study-groups/${res.data.id}`)
      }
    } catch (error) {
      message.error('创建失败')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <Button type="text" icon={<ArrowLeftOutlined />} onClick={() => navigate('/study-groups')}>
          返回
        </Button>
        <Title level={3} style={{ marginTop: 16 }}>
          <TeamOutlined /> 创建学习小组
        </Title>
      </div>

      <Card>
        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
          initialValues={{
            maxSize: 10,
            isPublic: 0
          }}
        >
          <Form.Item
            name="name"
            label="小组名称"
            rules={[{ required: true, message: '请输入小组名称' }]}
          >
            <Input placeholder="请输入小组名称" />
          </Form.Item>

          <Form.Item
            name="description"
            label="小组描述"
            rules={[{ required: true, message: '请输入小组描述' }]}
          >
            <TextArea rows={4} placeholder="请输入小组描述" />
          </Form.Item>

          <Form.Item
            name="courseId"
            label="关联课程"
          >
            <Select placeholder="请选择关联课程">
              <Option value={1}>高等数学</Option>
              <Option value={2}>Java程序设计</Option>
              <Option value={3}>数据库原理</Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="maxSize"
            label="最大人数"
            rules={[{ required: true, message: '请选择最大人数' }]}
          >
            <Select placeholder="请选择最大人数">
              <Option value={5}>5人</Option>
              <Option value={10}>10人</Option>
              <Option value={20}>20人</Option>
              <Option value={50}>50人</Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="isPublic"
            label="是否公开"
            rules={[{ required: true, message: '请选择是否公开' }]}
          >
            <Select placeholder="请选择是否公开">
              <Option value={0}>私有</Option>
              <Option value={1}>公开</Option>
            </Select>
          </Form.Item>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <Button onClick={() => navigate('/study-groups')}>取消</Button>
            <Button type="primary" htmlType="submit" loading={submitting}>
              创建
            </Button>
          </div>
        </Form>
      </Card>
    </div>
  )
}
