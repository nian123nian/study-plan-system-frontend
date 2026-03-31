<template>
  <div class="study-calendar">
    <div class="page-header">
      <h2>日历视图</h2>
      <div class="calendar-actions">
        <el-button @click="prevMonth"><el-icon><ArrowLeft /></el-icon> 上月</el-button>
        <span class="current-month">{{ currentYear }}年 {{ currentMonth }}月</span>
        <el-button @click="nextMonth">下月 <el-icon><ArrowRight /></el-icon></el-button>
        <el-button @click="goToday">今天</el-button>
      </div>
    </div>
    
    <el-card>
      <el-calendar v-model="currentDate">
        <template #date-cell="{ data }">
          <div class="calendar-cell" :class="{ 'is-today': isToday(data.day) }">
            <span class="day-number">{{ data.day.split('-')[2] }}</span>
            <div class="plan-list">
              <div v-for="plan in getPlansForDate(data.day)" :key="plan.id" class="plan-item" :class="getPlanClass(plan.status)" @click="viewPlan(plan)">
                <span class="plan-title">{{ plan.title }}</span>
                <el-tag :type="getPriorityType(plan.priority)" size="small">{{ getPriorityText(plan.priority) }}</el-tag>
              </div>
              <div v-if="getPlansForDate(data.day).length === 0" class="empty-plan">无计划</div>
            </div>
          </div>
        </template>
      </el-calendar>
    </el-card>
    
    <el-dialog v-model="planDialogVisible" title="计划详情" width="500px">
      <el-descriptions :column="1" border>
        <el-descriptions-item label="标题">{{ selectedPlan?.title }}</el-descriptions-item>
        <el-descriptions-item label="日期">{{ selectedPlan?.planDate }}</el-descriptions-item>
        <el-descriptions-item label="时间">{{ selectedPlan?.startTime || '全天' }} ~ {{ selectedPlan?.endTime || '' }}</el-descriptions-item>
        <el-descriptions-item label="优先级">
          <el-tag :type="getPriorityType(selectedPlan?.priority)" size="small">{{ getPriorityText(selectedPlan?.priority) }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusType(selectedPlan?.status)" size="small">{{ getStatusText(selectedPlan?.status) }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="描述">{{ selectedPlan?.description || '暂无描述' }}</el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <el-button @click="planDialogVisible = false">关闭</el-button>
        <el-button v-if="selectedPlan?.status !== 2" type="primary" @click="goToComplete">完成计划</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { getPlanCalendar } from '@/api/student'
import dayjs from 'dayjs'

const router = useRouter()
const currentDate = ref(new Date())
const currentYear = ref(dayjs().year())
const currentMonth = ref(dayjs().month() + 1)
const plans = ref([])
const planDialogVisible = ref(false)
const selectedPlan = ref(null)

const getPriorityType = (p) => ({ 1: 'danger', 2: 'warning', 3: 'info' }[p] || 'info')
const getPriorityText = (p) => ({ 1: '高', 2: '中', 3: '低' }[p] || '中')
const getStatusType = (s) => ({ 0: 'info', 1: 'warning', 2: 'success', 3: 'danger' }[s] || 'info')
const getStatusText = (s) => ({ 0: '未开始', 1: '进行中', 2: '已完成', 3: '已取消' }[s] || '未知')
const getPlanClass = (status) => ({ 0: 'plan-not-started', 1: 'plan-progress', 2: 'plan-completed', 3: 'plan-cancelled' }[status] || '')

const isToday = (date) => dayjs(date).isSame(dayjs(), 'day')

const getPlansForDate = (date) => {
  return plans.value.filter(p => p.planDate === date)
}

const loadCalendar = async () => {
  try {
    const res = await getPlanCalendar(currentYear.value, currentMonth.value)
    plans.value = res.days?.flatMap(day => day.plans || []) || []
  } catch (error) {
    ElMessage.error('加载日历数据失败')
    plans.value = []
  }
}

const prevMonth = () => {
  const newDate = dayjs(currentDate.value).subtract(1, 'month')
  currentDate.value = newDate.toDate()
  currentYear.value = newDate.year()
  currentMonth.value = newDate.month() + 1
  loadCalendar()
}

const nextMonth = () => {
  const newDate = dayjs(currentDate.value).add(1, 'month')
  currentDate.value = newDate.toDate()
  currentYear.value = newDate.year()
  currentMonth.value = newDate.month() + 1
  loadCalendar()
}

const goToday = () => {
  currentDate.value = new Date()
  currentYear.value = dayjs().year()
  currentMonth.value = dayjs().month() + 1
  loadCalendar()
}

const viewPlan = (plan) => {
  selectedPlan.value = plan
  planDialogVisible.value = true
}

const goToComplete = () => {
  planDialogVisible.value = false
  router.push('/student/plan')
}

onMounted(() => {
  loadCalendar()
})
</script>

<style scoped>
.study-calendar { padding: 20px; }
.calendar-actions { display: flex; align-items: center; gap: 16px; }
.current-month { font-size: 18px; font-weight: bold; }
.calendar-cell { min-height: 100px; padding: 4px; }
.day-number { font-size: 14px; font-weight: bold; color: #666; }
.is-today .day-number { color: #409EFF; }
.plan-list { margin-top: 8px; }
.plan-item { background: #f5f7fa; border-radius: 4px; padding: 4px 8px; margin-bottom: 4px; font-size: 12px; cursor: pointer; display: flex; justify-content: space-between; align-items: center; }
.plan-item:hover { background: #e6f7ff; }
.plan-not-started { border-left: 3px solid #909399; }
.plan-progress { border-left: 3px solid #E6A23C; }
.plan-completed { border-left: 3px solid #67C23A; text-decoration: line-through; opacity: 0.7; }
.plan-cancelled { border-left: 3px solid #F56C6C; text-decoration: line-through; opacity: 0.7; }
.plan-title { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; flex: 1; margin-right: 4px; }
.empty-plan { color: #ccc; font-size: 12px; text-align: center; padding: 8px; }
</style>