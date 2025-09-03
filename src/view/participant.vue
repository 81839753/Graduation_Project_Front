<template>
  <div>
    <h2>活动参与情况统计</h2>
    <div ref="chartContainer" style="width: 100%; height: 600px;"></div>
  </div>
</template>

<script lang="ts" setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import * as echarts from 'echarts'
import axios from '../util/request.js' // 导入 HTTP 请求工具
import {api} from '../api/event_api.js'

// 图表实例和容器引用
const chartContainer = ref<HTMLDivElement | null>(null)
let chartInstance: echarts.ECharts | null = null

// 获取活动参与数据
// 获取活动参与数据
// 获取活动参与数据
const getParticipantData = async () => {
  try {
    const response = await api.eventsAndParticipants()
    console.log('API 响应:', response)

    // 由于你的 request.js 已经处理了响应，直接返回 response 即可
    // response 应该就是数据数组
    return Array.isArray(response) ? response : []
  } catch (error) {
    console.error('获取数据失败:', error)
    return []
  }
}



// 初始化图表
const initChart = async () => {
  if (!chartContainer.value) return

  // 销毁之前的实例
  if (chartInstance) {
    chartInstance.dispose()
  }

  // 初始化新的图表实例
  chartInstance = echarts.init(chartContainer.value)

  // 显示加载状态
  chartInstance.showLoading()

  try {
    // 获取数据
    const rawData = await getParticipantData()

    // 添加调试信息 - 在这里添加
    console.log('=== 调试信息 ===')
    console.log('原始数据:', rawData)
    console.log('原始数据类型:', typeof rawData)
    console.log('是否为数组:', Array.isArray(rawData))
    console.log('数组长度:', rawData.length)

    if (rawData.length > 0) {
      console.log('第一条数据:', rawData[0])
    }

    // 处理数据格式
    const chartData = rawData.map((item: any) => ({
      value: item.participantCount,
      name: `${item.title} (${item.participantCount}人)`
    }))

    console.log('处理后的图表数据:', chartData)
    console.log('图表数据长度:', chartData.length)

    // 图表配置
    const option = {
      title: {
        text: '活动参与情况统计',
        left: 'center'
      },
      // legend: {
      //   top: 'bottom',
      //   bottom: 30,           // 增加底部间距
      //   padding: [10, 0, 10, 0], // 内边距
      //   itemGap: 15,          // 图例项间距
      //   textStyle: {
      //     fontSize: 12,
      //     lineHeight: 16
      //   }
      // },
      toolbox: {
        show: true,
        feature: {
          mark: { show: true },
          dataView: { show: true, readOnly: false },
          restore: { show: true },
          saveAsImage: { show: true }
        }
      },
      series: [
        {
          name: '活动参与人数',
          type: 'pie',
          radius: [50, 250],
          center: ['50%', '50%'],
          roseType: 'area',
          itemStyle: {
            borderRadius: 8
          },
          data: chartData
        }
      ]
    }

    console.log('图表配置:', option)

    // 隐藏加载状态并设置配置
    chartInstance.hideLoading()
    chartInstance.setOption(option)

  } catch (error) {
    chartInstance.hideLoading()
    console.error('图表初始化失败:', error)
  }
}

// 窗口大小改变时重置图表大小
const handleResize = () => {
  if (chartInstance) {
    chartInstance.resize()
  }
}

// 组件挂载时初始化图表
onMounted(() => {
  initChart()
  window.addEventListener('resize', handleResize)
})

// 组件卸载前清理资源
onBeforeUnmount(() => {
  if (chartInstance) {
    chartInstance.dispose()
    chartInstance = null
  }
  window.removeEventListener('resize', handleResize)
})
</script>

<style scoped>
/* 可以添加一些样式 */
</style>
