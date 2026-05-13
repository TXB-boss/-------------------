import { Card, Row, Col, Statistic, Select, Spin, message, Empty } from 'antd'
import { TrophyOutlined, ArrowUpOutlined, BarChartOutlined, RiseOutlined } from '@ant-design/icons'
import { useState, useEffect, useRef } from 'react'
import { scoreApi } from '../../api'
import * as echarts from 'echarts'

const { Option } = Select

export default function ScoreStatistics() {
  const [loading, setLoading] = useState(false)
  const [statistics, setStatistics] = useState<any>(null)
  const [filterType, setFilterType] = useState<number | null>(null)
  const barChartRef = useRef<HTMLDivElement>(null)
  const pieChartRef = useRef<HTMLDivElement>(null)
  const lineChartRef = useRef<HTMLDivElement>(null)
  const barChart = useRef<echarts.ECharts | null>(null)
  const pieChart = useRef<echarts.ECharts | null>(null)
  const lineChart = useRef<echarts.ECharts | null>(null)

  const loadStatistics = async () => {
    setLoading(true)
    try {
      const res: any = await scoreApi.getStatistics({ type: filterType === null ? undefined : filterType })
      if (res.code === 200) {
        setStatistics(res.data)
      }
    } catch (error) {
      message.error('加载统计数据失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadStatistics()
  }, [filterType])

  useEffect(() => {
    if (statistics && barChartRef.current) {
      if (!barChart.current) {
        barChart.current = echarts.init(barChartRef.current)
      }

      const scoreDistribution = statistics.scoreDistribution || {}
      const option = {
        title: { text: '成绩分布', left: 'center' },
        tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
        xAxis: { type: 'category', data: ['0-59', '60-69', '70-79', '80-89', '90-100'] },
        yAxis: { type: 'value', name: '数量' },
        series: [{
          type: 'bar',
          data: [
            scoreDistribution['0-59'] || 0,
            scoreDistribution['60-69'] || 0,
            scoreDistribution['70-79'] || 0,
            scoreDistribution['80-89'] || 0,
            scoreDistribution['90-100'] || 0
          ],
          itemStyle: {
            color: (params: any) => {
              const colors = ['#f5222d', '#faad14', '#1890ff', '#13c2c2', '#52c41a']
              return colors[params.dataIndex]
            }
          }
        }]
      }
      barChart.current.setOption(option)
    }
  }, [statistics])

  useEffect(() => {
    if (statistics && pieChartRef.current) {
      if (!pieChart.current) {
        pieChart.current = echarts.init(pieChartRef.current)
      }

      const passCount = statistics.passCount || 0
      const totalCount = statistics.totalCount || 0
      const failCount = totalCount - passCount

      const option = {
        title: { text: '及格率', left: 'center' },
        tooltip: { trigger: 'item' },
        legend: { orient: 'vertical', left: 'left' },
        series: [{
          type: 'pie',
          radius: ['40%', '70%'],
          avoidLabelOverlap: false,
          itemStyle: { borderRadius: 10, borderColor: '#fff', borderWidth: 2 },
          label: { show: true, formatter: '{b}: {c} ({d}%)' },
          data: [
            { value: passCount, name: '及格', itemStyle: { color: '#52c41a' } },
            { value: failCount, name: '不及格', itemStyle: { color: '#f5222d' } }
          ]
        }]
      }
      pieChart.current.setOption(option)
    }
  }, [statistics])

  useEffect(() => {
    if (statistics && lineChartRef.current) {
      if (!lineChart.current) {
        lineChart.current = echarts.init(lineChartRef.current)
      }

      const scoreTrend = statistics.scoreTrend || []
      const trendLabels = statistics.trendLabels || []
      
      const option = {
        title: { text: '成绩趋势', left: 'center' },
        tooltip: { trigger: 'axis' },
        xAxis: { type: 'category', data: trendLabels.length > 0 ? trendLabels : ['第1次', '第2次', '第3次', '第4次', '第5次'] },
        yAxis: { type: 'value', min: 0, max: 100, name: '分数' },
        series: [{
          type: 'line',
          data: scoreTrend.length > 0 ? scoreTrend : [0, 0, 0, 0, 0],
          smooth: true,
          itemStyle: { color: '#1890ff' },
          areaStyle: { color: 'rgba(24, 144, 255, 0.2)' }
        }]
      }
      lineChart.current.setOption(option)
    }
  }, [statistics])

  useEffect(() => {
    const handleResize = () => {
      barChart.current?.resize()
      pieChart.current?.resize()
      lineChart.current?.resize()
    }
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  return (
    <div>
      <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>成绩统计</h2>
        <div style={{ display: 'flex', gap: 16 }}>
          <Select
            style={{ width: 150 }}
            placeholder="全部类型"
            value={filterType}
            onChange={setFilterType}
          >
            <Option value={null}>全部</Option>
            <Option value={1}>课程</Option>
            <Option value={2}>作业</Option>
            <Option value={3}>考试</Option>
            <Option value={4}>实验</Option>
            <Option value={5}>实训</Option>
          </Select>
        </div>
      </div>

      <Spin spinning={loading}>
        {statistics ? (
          <>
            <Row gutter={16} style={{ marginBottom: 24 }}>
              <Col span={6}>
                <Card>
                  <Statistic
                    title="平均分"
                    value={statistics.avgScore || 0}
                    precision={2}
                    prefix={<TrophyOutlined />}
                    valueStyle={{ color: '#1890ff' }}
                  />
                </Card>
              </Col>
              <Col span={6}>
                <Card>
                  <Statistic
                    title="最高分"
                    value={statistics.maxScore || 0}
                    prefix={<ArrowUpOutlined />}
                    valueStyle={{ color: '#52c41a' }}
                  />
                </Card>
              </Col>
              <Col span={6}>
                <Card>
                  <Statistic
                    title="最低分"
                    value={statistics.minScore || 0}
                    prefix={<RiseOutlined />}
                    valueStyle={{ color: '#f5222d' }}
                  />
                </Card>
              </Col>
              <Col span={6}>
                <Card>
                  <Statistic
                    title="参考次数"
                    value={statistics.totalCount || 0}
                    prefix={<BarChartOutlined />}
                    valueStyle={{ color: '#13c2c2' }}
                  />
                </Card>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={12}>
                <Card style={{ height: 400 }}>
                  <div ref={barChartRef} style={{ width: '100%', height: 350 }}></div>
                </Card>
              </Col>
              <Col span={12}>
                <Card style={{ height: 400 }}>
                  <div ref={pieChartRef} style={{ width: '100%', height: 350 }}></div>
                </Card>
              </Col>
            </Row>

            <Row style={{ marginTop: 24 }}>
              <Col span={24}>
                <Card style={{ height: 400 }}>
                  <div ref={lineChartRef} style={{ width: '100%', height: 350 }}></div>
                </Card>
              </Col>
            </Row>
          </>
        ) : (
          <Empty description="暂无统计数据" />
        )}
      </Spin>
    </div>
  )
}
