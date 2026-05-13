import { ConfigProvider } from 'antd'
import zhCN from 'antd/locale/zh_CN'
import AppRoutes from './routes'
import { Provider } from 'react-redux'
import { store } from './store'

function App() {
  return (
    <Provider store={store}>
      <ConfigProvider locale={zhCN}>
        <AppRoutes />
      </ConfigProvider>
    </Provider>
  )
}

export default App
