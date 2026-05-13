import { Button, Form, Input, Card, message, Checkbox } from 'antd'
import { UserOutlined, LockOutlined, SecurityScanOutlined } from '@ant-design/icons'
import { useNavigate, Link } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { setToken, setUserInfo } from '../../store/slices/userSlice'
import { authApi } from '../../api'
import { useState, useEffect } from 'react'

export default function Login() {
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const [form] = Form.useForm()
  const [captchaId, setCaptchaId] = useState('')
  const [captchaUrl, setCaptchaUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [captchaLoading, setCaptchaLoading] = useState(false)

  const loadCaptcha = async () => {
    setCaptchaLoading(true)
    try {
      const res: any = await authApi.getCaptchaInfo()
      if (res.code === 200) {
        setCaptchaId(res.data.captchaId)
        setCaptchaUrl(res.data.image)
      }
    } catch (error) {
      console.error('加载验证码失败', error)
    } finally {
      setCaptchaLoading(false)
    }
  }

  useEffect(() => {
    loadCaptcha()
  }, [])

  const handleLogin = async (values: any) => {
    setLoading(true)
    try {
      const data = { ...values, captchaId }
      const res: any = await authApi.login(data)
      if (res.code === 200) {
        const { token, userInfo } = res.data
        dispatch(setToken(token))
        dispatch(setUserInfo(userInfo))
        if (values.rememberMe) {
          localStorage.setItem('rememberMe', 'true')
        } else {
          localStorage.removeItem('rememberMe')
        }
        message.success('登录成功')
        navigate('/')
      }
    } catch (error: any) {
      message.error(error.response?.data?.message || '登录失败')
      loadCaptcha()
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', background: '#f0f2f5' }}>
      <Card title="学生登录" style={{ width: 400 }}>
        <Form form={form} onFinish={handleLogin} size="large">
          <Form.Item name="username" rules={[{ required: true, message: '请输入用户名/学号/手机号' }]}>
            <Input prefix={<UserOutlined />} placeholder="请输入用户名/学号/手机号" />
          </Form.Item>
          <Form.Item name="password" rules={[{ required: true, message: '请输入密码' }]}>
            <Input.Password prefix={<LockOutlined />} placeholder="请输入密码" />
          </Form.Item>
          <Form.Item name="captcha" rules={[{ required: true, message: '请输入验证码' }]}>
            <div style={{ display: 'flex', gap: 8 }}>
              <Input
                prefix={<SecurityScanOutlined />}
                placeholder="请输入验证码"
                style={{ flex: 1 }}
              />
              <div
                style={{
                  width: 100,
                  height: 40,
                  cursor: 'pointer',
                  borderRadius: 4,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: '#f5f5f5',
                  overflow: 'hidden'
                }}
                onClick={loadCaptcha}
              >
                {captchaLoading ? (
                  <span style={{ fontSize: 12 }}>加载中...</span>
                ) : captchaUrl ? (
                  <img
                    src={captchaUrl}
                    alt="验证码"
                    style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                  />
                ) : (
                  <span style={{ fontSize: 12 }}>点击刷新</span>
                )}
              </div>
            </div>
          </Form.Item>
          <Form.Item name="rememberMe" valuePropName="checked" initialValue={false}>
            <Checkbox>记住我</Checkbox>
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" block loading={loading}>
              登录
            </Button>
          </Form.Item>
          <div style={{ textAlign: 'center' }}>
            还没有账号？<Link to="/register">立即注册</Link>
          </div>
        </Form>
      </Card>
    </div>
  )
}
