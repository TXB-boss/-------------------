import { Card, Form, Input, Button, message, Tabs, Divider, Alert } from 'antd'
import { LockOutlined, SafetyOutlined } from '@ant-design/icons'
import { useState } from 'react'
import { userApi } from '../../api'

export default function Settings() {
  const [passwordForm] = Form.useForm()
  const [loading, setLoading] = useState(false)

  const handleUpdatePassword = async (values: any) => {
    if (values.newPassword !== values.confirmPassword) {
      message.error('两次输入的密码不一致')
      return
    }
    try {
      setLoading(true)
      await userApi.updatePassword(values.oldPassword, values.newPassword)
      message.success('密码修改成功，请重新登录')
      passwordForm.resetFields()
    } catch (error) {
      console.error('密码修改失败:', error)
      message.error('密码修改失败，请检查原密码是否正确')
    } finally {
      setLoading(false)
    }
  }

  const items = [
    {
      key: 'security',
      label: (
        <span>
          <SafetyOutlined />
          安全设置
        </span>
      ),
      children: (
        <div>
          <Alert
            message="安全提示"
            description="为了您的账号安全，请定期修改密码，并使用强度较高的密码。"
            type="info"
            showIcon
            style={{ marginBottom: 24 }}
          />
          <Card title="修改密码" style={{ maxWidth: 600 }}>
            <Form
              form={passwordForm}
              layout="vertical"
              onFinish={handleUpdatePassword}
            >
              <Form.Item
                label="原密码"
                name="oldPassword"
                rules={[{ required: true, message: '请输入原密码' }]}
              >
                <Input.Password
                  placeholder="请输入原密码"
                  prefix={<LockOutlined />}
                />
              </Form.Item>
              <Form.Item
                label="新密码"
                name="newPassword"
                rules={[
                  { required: true, message: '请输入新密码' },
                  { min: 6, message: '密码长度至少6位' }
                ]}
              >
                <Input.Password
                  placeholder="请输入新密码（至少6位）"
                  prefix={<LockOutlined />}
                />
              </Form.Item>
              <Form.Item
                label="确认新密码"
                name="confirmPassword"
                rules={[
                  { required: true, message: '请再次输入新密码' },
                  ({ getFieldValue }) => ({
                    validator(_, value) {
                      if (!value || getFieldValue('newPassword') === value) {
                        return Promise.resolve()
                      }
                      return Promise.reject(new Error('两次输入的密码不一致'))
                    },
                  }),
                ]}
              >
                <Input.Password
                  placeholder="请再次输入新密码"
                  prefix={<LockOutlined />}
                />
              </Form.Item>
              <Form.Item>
                <Button 
                  type="primary" 
                  htmlType="submit" 
                  loading={loading}
                >
                  修改密码
                </Button>
              </Form.Item>
            </Form>
          </Card>
        </div>
      ),
    },
  ]

  return (
    <div>
      <Card title="系统设置">
        <Tabs items={items} defaultActiveKey="security" />
      </Card>
    </div>
  )
}
