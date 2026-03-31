<template>
  <div class="dashboard">
    <div class="page-header">
      <h2>我的首页</h2>
      <el-date-picker v-model="dateRange" type="daterange" range-separator="至" start-placeholder="开始日期" end-placeholder="结束日期" size="small" @change="loadData" />
    </div>
    
    <el-row :gutter="20" class="stats-row">
      <el-col :xs="12" :sm="12" :md="6" v-for="stat in stats" :key="stat.title">
        <el-card class="stat-card">
          <div class="stat-icon" :style="{ background: stat.color }">
            <el-icon :size="28"><component :is="stat.icon" /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ stat.value }}</div>
            <div class="stat-title">{{ stat.title }}</div>
          </div>
        </el-card>
      </el-col>
    </el-row>
    
    <el-row :gutter="20">
      <el-col :xs="24" :md="16">
        <el-card class="chart-card">
          <template #header>
            <span>学习计划完成趋势</span>
          </template>
          <div ref="trendChartRef" style="height: 350px"></div>
        </el-card>
      </el-col>
      
      <el-col :xs="24" :md="8">
        <el-card class="plan-card">
          <template #header>
            <span>今日学习计划</span>
            <el-button type="primary" link @click="goToPlan">查看全部</el-button>
          </template>
          <div v-if="todayPlans.length === 0" class="empty-tip">暂无今日计划</div>
          <div v-for="plan in todayPlans" :key="plan.id" class="plan-item">
            <div class="plan-title">
              <el-tag :type="getPriorityType(plan.priority)" size="small">{{ getPriorityText(plan.priority) }}</el-tag>
              <span>{{ plan.title }}</span>
            </div>
            <div class="plan-time">
              <el-icon><Clock /></el-icon>
              {{ plan.startTime || '全天' }}
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import * as echarts from 'echarts'
import { getPlanList } from '@/api/student'
import dayjs from 'dayjs'

const router = useRouter()
const trendChartRef = ref(null)
const dateRange = ref([dayjs().startOf('month').toDate(), dayjs().endOf('month').toDate()])

const stats = ref([
  { title: '进行中目标', value: 0, icon: 'Flag', color: '#409EFF' },
  { title: '今日计划', value: 0, icon: 'Calendar', color: '#67C23A' },
  { title: '已完成计划', value: 0, icon: 'CircleCheck', color: '#E6A23C' },
  { title: '我的帖子', value: 0, icon: 'Document', color: '#F56C6C' }
])

const todayPlans = ref([])

const getPriorityType = (p) => ({ 1: 'danger', 2: 'warning', 3: 'info' }[p] || 'info')
const getPriorityText = (p) => ({ 1: '高', 2: '中', 3: '低' }[p] || '中')

const goToPlan = () => router.push('/student/plan')

const loadData = async () => {
  // 检查是否已登录
  const token = localStorage.getItem('token')
  if (!token) {
    console.log('未登录，跳过加载数据')
    return
  }
  
  try {
    const res = await getPlanList({ pageNum: 1, pageSize: 100 })
    const plans = res.records || []
    
    const today = dayjs().format('YYYY-MM-DD')
    todayPlans.value = plans.filter(p => p.planDate === today && p.status !== 2)
    
    stats.value[0].value = plans.filter(p => p.status !== 2).length
    stats.value[1].value = todayPlans.value.length
    stats.value[2].value = plans.filter(p => p.status === 2).length
    
    const last7Days = []
    const planCounts = []
    for (let i = 6; i >= 0; i--) {
      const date = dayjs().subtract(i, 'day').format('MM-DD')
      last7Days.push(date)
      const count = plans.filter(p => p.planDate === dayjs().subtract(i, 'day').format('YYYY-MM-DD')).length
      planCounts.push(count)
    }
    
    if (trendChartRef.value) {
      const chart = echarts.init(trendChartRef.value)
      chart.setOption({
        tooltip: { trigger: 'axis' },
        xAxis: { type: 'category', data: last7Days },
        yAxis: { type: 'value', name: '计划数量' },
        series: [{ type: 'line', data: planCounts, smooth: true, areaStyle: { opacity: 0.3 }, lineStyle: { color: '#409EFF', width: 2 } }]
      })
    }
  } catch (error) {
    console.error('加载数据失败:', error)
  }
}

onMounted(() => {
  loadData()
})
</script>

<style scoped>
.dashboard { padding: 20px; }
.stats-row { margin-bottom: 20px; }
.stat-card { display: flex; align-items: center; padding: 20px; }
.stat-icon { width: 56px; height: 56px; border-radius: 12px; display: flex; align-items: center; justify-content: center; color: white; margin-right: 16px; }
.stat-info { flex: 1; }
.stat-value { font-size: 28px; font-weight: bold; color: #333; }
.stat-title { font-size: 14px; color: #999; margin-top: 4px; }
.chart-card, .plan-card { margin-bottom: 20px; }
.plan-item { padding: 12px 0; border-bottom: 1px solid #eee; }
.plan-item:last-child { border-bottom: none; }
.plan-title { display: flex; align-items: center; gap: 8px; margin-bottom: 8px; }
.plan-time { font-size: 12px; color: #999; display: flex; align-items: center; gap: 4px; }
.empty-tip { text-align: center; padding: 40px; color: #999; }
</style>