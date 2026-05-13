import axios, { AxiosInstance, InternalAxiosRequestConfig } from 'axios'
import { message } from 'antd'
import { store } from '../store'
import { logout } from '../store/slices/userSlice'

const service: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 30000,
})

// 不需要强制登出的路径列表
const noLogoutPaths = [
  '/exams/',
]

// 检查路径是否在不需要登出的列表中
const shouldNotLogout = (url?: string): boolean => {
  if (!url) return false
  return noLogoutPaths.some(path => url.includes(path))
}

service.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = store.getState().user.token
    const userInfo = store.getState().user.userInfo
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`
    }
    // 添加 userId 头
    if (userInfo?.id && config.headers) {
      config.headers.userId = userInfo.id
    } else {
      // 默认用户ID为1
      config.headers.userId = '1'
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

service.interceptors.response.use(
  (response) => {
    // 如果是 blob 类型响应，直接返回完整 response
    if (response.config.responseType === 'blob') {
      return response
    }
    const res = response.data
    if (res.code !== 200) {
      if (res.code === 401 && !shouldNotLogout(response.config.url)) {
        store.dispatch(logout())
      } else {
        message.error(res.message || '请求失败')
      }
      return Promise.reject(new Error(res.message || '请求失败'))
    }
    return res
  },
  (error) => {
    // 处理 HTTP 401 错误，但对考试相关接口不强制登出
    if (error.response?.status === 401) {
      if (!shouldNotLogout(error.config?.url)) {
        store.dispatch(logout())
      } else {
        console.warn('考试相关接口返回 401，但不执行登出操作', error.config?.url)
        message.error('认证失败，请重试')
      }
    } else {
      message.error(error.message || '网络错误')
    }
    return Promise.reject(error)
  }
)

export default service
