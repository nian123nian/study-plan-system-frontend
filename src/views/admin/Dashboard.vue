<template>
  <div class="admin-dashboard">
    <div class="page-header">
      <h2>数据统计</h2>
      <el-button @click="refreshData" :loading="loading">
        <el-icon><Refresh /></el-icon>
        刷新
      </el-button>
    </div>
    
    <el-row :gutter="20" class="stats-row">
      <el-col :xs="12" :sm="12" :md="6" v-for="stat in stats" :key="stat.title">
        <el-card class="stat-card">
          <div class="stat-icon" :style="{ background: stat.color }">
            <el-icon :size="32"><component :is="stat.icon" /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ stat.value }}</div>
            <div class="stat-title">{{ stat.title }}</div>
          </div>
        </el-card>
      </el-col>
    </el-row>
    
    <el-row :gutter="20">
      <el-col :xs="24" :md="14">
        <el-card class="chart-card">
          <template #header><span>近7天day计划完成趋势</span></template>
          <div ref="trendChartRef" style="height: 350px"></div>
        </el-card>
      </el-col>
      <el-col :xs="24" :md="10">
        <el-card class="chart-card">
          <template #header><span>各专业学生分布</span></template>
          <div ref="pieChartRef" style="height: 350px"></div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import * as echarts from 'echarts'
import { ElMessage } from 'element-plus'
import { getDashboard } from '@/api/admin'

const loading = ref(false)
const trendChartRef = ref(null)
const pieChartRef = ref(null)

const stats = ref([
  { title: '学生总数', value: 0, icon: 'User', color: '#409EFF' },
  { title: '今日新增计划', value: 0, icon: 'Calendar', color: '#67C23A' },
  { title: '帖子总数', value: 0, icon: 'ChatLineSquare', color: '#E6A23C' },
  { title: '资源总数', value: 0, icon: 'FolderOpened', color: '#F56C6C' }
])

const loadData = async () => {
  loading.value = true
  try {
    const res = await getDashboard()
    const summary = res?.summary || {}
    stats.value[0].value = summary.studentTotal || 0
    stats.value[1].value = summary.todayNewPlans || 0
    stats.value[2].value = summary.postTotal || 0
    stats.value[3].value = summary.resourceTotal || 0
    
    if (trendChartRef.value && res?.trend7Days) {
      const trendChart = echarts.init(trendChartRef.value)
      trendChart.setOption({
        tooltip: { trigger: 'axis' },
        xAxis: { type: 'category', data: res.trend7Days.map(item => item.date) },
        yAxis: { type: 'value', name: '完成数量' },
        series: [{ type: 'line', data: res.trend7Days.map(item => item.completedCount), smooth: true, areaStyle: { opacity: 0.3 }, lineStyle: { color: '#409EFF', width: 2 } }]
      })
    }
    
    if (pieChartRef.value && res.majorDistribution) {
      const pieChart = echarts.init(pieChartRef.value)
      pieChart.setOption({
        tooltip: { trigger: 'item' },
        legend: { orient: 'vertical', left: 'left' },
        series: [{ type: 'pie', radius: '50%', data: res.majorDistribution.map(item => ({ name: item.major, value: item.count })) }]
      })
    }
  } catch (error) { ElMessage.error('加载数据失败') }
  finally { loading.value = false }
}

const refreshData = () => loadData()

onMounted(() => loadData())
</script>

<style scoped>
.admin-dashboard { padding: 20px; }
.stats-row { margin-bottom: 20px; }
.stat-card { display: flex; align-items: center; padding: 20px; }
.stat-icon { width: 60px; height: 60px; border-radius: 12px; display: flex; align-items: center; justify-content: center; color: white; margin-right: 16px; }
.stat-info { flex: 1; }
.stat-value { font-size: 28px; font-weight: bold; color: #333; }
.stat-title { font-size: 14px; color: #999; margin-top: 4px; }
.chart-card { margin-bottom: 20px; }
</style>