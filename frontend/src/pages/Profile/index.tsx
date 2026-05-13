import { Card, Form, Input, Button, Avatar, Row, Col, DatePicker, Select, message, Spin, Upload } from 'antd'
import { UserOutlined, SaveOutlined, UploadOutlined } from '@ant-design/icons'
import { useEffect, useState } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { RootState } from '../../store'
import { setUserInfo } from '../../store/slices/userSlice'
import { userApi } from '../../api'
import request from '../../utils/request'
import dayjs from 'dayjs'
import type { UploadProps } from 'antd'

const { TextArea } = Input
const { Option } = Select

interface UserInfo {
  id: number
  studentNo: string
  username: string
  realName: string
  phone: string
  email: string
  avatar: string
  gender: number
  birthday: string
  college: string
  major: string
  grade: string
  clazz: string
}

export default function Profile() {
  const userInfoFromStore = useSelector((state: RootState) => state.user.userInfo)
  const dispatch = useDispatch()
  const [form] = Form.useForm()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [avatarUrl, setAvatarUrl] = useState<string | undefined>()

  useEffect(() => {
    fetchUserInfo()
  }, [])

  const fetchUserInfo = async () => {
    try {
      setLoading(true)
      const res = await userApi.getUserInfo()
      if (res.data) {
        const userInfo = res.data
        setAvatarUrl(userInfo.avatar)
        form.setFieldsValue({
          ...userInfo,
          birthday: userInfo.birthday ? dayjs(userInfo.birthday) : null
        })
      }
    } catch (error) {
      console.error('获取用户信息失败:', error)
      message.error('获取用户信息失败')
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async (values: any) => {
    try {
      setSaving(true)
      const formattedValues = {
        ...values,
        avatar: avatarUrl,
        birthday: values.birthday ? values.birthday.format('YYYY-MM-DD') : null
      }
      const res = await userApi.updateUserInfo(formattedValues)
      if (res.data) {
        // 更新 Redux store 中的用户信息
        const updatedUserInfo = {
          ...userInfoFromStore,
          ...res.data
        }
        dispatch(setUserInfo(updatedUserInfo))
      }
      message.success('保存成功')
    } catch (error) {
      console.error('保存失败:', error)
      message.error('保存失败')
    } finally {
      setSaving(false)
    }
  }

  const customUpload = async (options: any) => {
    const { file, onSuccess, onError } = options
    try {
      const formData = new FormData()
      formData.append('file', file)
      
      // 使用我们的 request 工具发送请求，会自动携带 token
      const res = await request.post('/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })
      
      if (res.code === 200 && res.data) {
        message.success(`${file.name} 上传成功`)
        const newAvatarUrl = res.data.url
        setAvatarUrl(newAvatarUrl)
        
        // 立即更新 Redux store 中的头像，这样其他页面也能立即看到新头像
        const updatedUserInfo = {
          ...userInfoFromStore,
          avatar: newAvatarUrl
        }
        dispatch(setUserInfo(updatedUserInfo))
        
        onSuccess(res)
      } else {
        message.error(res.message || '上传失败')
        onError(new Error(res.message || '上传失败'))
      }
    } catch (error: any) {
      console.error('上传失败:', error)
      message.error(error.message || '上传失败')
      onError(error)
    }
  }

  const uploadProps: UploadProps = {
    name: 'file',
    customRequest: customUpload,
    maxCount: 1,
    showUploadList: false,
    beforeUpload(file) {
      const isImage = file.type.startsWith('image/')
      if (!isImage) {
        message.error('只能上传图片文件!')
        return false
      }
      const isLt2M = file.size / 1024 / 1024 < 2
      if (!isLt2M) {
        message.error('图片大小不能超过 2MB!')
        return false
      }
      return true
    }
  }

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
        <Spin size="large" />
      </div>
    )
  }

  return (
    <div>
      <Card title="个人中心">
        <Row gutter={32}>
          <Col xs={24} sm={24} md={8} style={{ textAlign: 'center' }}>
            <Upload {...uploadProps}>
              <div style={{ cursor: 'pointer' }}>
                <Avatar 
                  size={150} 
                  icon={<UserOutlined />} 
                  src={avatarUrl}
                  style={{ marginBottom: 16 }}
                />
                <div style={{ color: '#1890ff', fontSize: 14 }}>
                  <UploadOutlined /> 点击更换头像
                </div>
              </div>
            </Upload>
            <div style={{ fontSize: 20, fontWeight: 'bold', marginTop: 16, marginBottom: 8 }}>
              {userInfoFromStore?.realName || '用户'}
            </div>
            <div style={{ color: '#999' }}>
              {userInfoFromStore?.studentNo || '未设置学号'}
            </div>
          </Col>
          <Col xs={24} sm={24} md={16}>
            <Form
              form={form}
              layout="vertical"
              onFinish={handleSave}
              initialValues={{
                gender: 0
              }}
            >
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    label="学号"
                    name="studentNo"
                  >
                    <Input disabled />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    label="用户名"
                    name="username"
                  >
                    <Input disabled />
                  </Form.Item>
                </Col>
              </Row>
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    label="真实姓名"
                    name="realName"
                    rules={[{ required: true, message: '请输入真实姓名' }]}
                  >
                    <Input placeholder="请输入真实姓名" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    label="性别"
                    name="gender"
                  >
                    <Select>
                      <Option value={0}>保密</Option>
                      <Option value={1}>男</Option>
                      <Option value={2}>女</Option>
                    </Select>
                  </Form.Item>
                </Col>
              </Row>
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    label="手机号"
                    name="phone"
                  >
                    <Input placeholder="请输入手机号" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    label="邮箱"
                    name="email"
                  >
                    <Input placeholder="请输入邮箱" />
                  </Form.Item>
                </Col>
              </Row>
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    label="生日"
                    name="birthday"
                  >
                    <DatePicker style={{ width: '100%' }} placeholder="请选择生日" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    label="学院"
                    name="college"
                  >
                    <Input placeholder="请输入学院" />
                  </Form.Item>
                </Col>
              </Row>
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    label="专业"
                    name="major"
                  >
                    <Input placeholder="请输入专业" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    label="年级"
                    name="grade"
                  >
                    <Input placeholder="请输入年级" />
                  </Form.Item>
                </Col>
              </Row>
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    label="班级"
                    name="clazz"
                  >
                    <Input placeholder="请输入班级" />
                  </Form.Item>
                </Col>
              </Row>
              <Form.Item>
                <Button 
                  type="primary" 
                  htmlType="submit" 
                  icon={<SaveOutlined />}
                  loading={saving}
                >
                  保存修改
                </Button>
              </Form.Item>
            </Form>
          </Col>
        </Row>
      </Card>
    </div>
  )
}
