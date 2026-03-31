<template>
  <div class="study-plan">
    <div class="page-header">
      <h2>学习计划</h2>
      <el-button type="primary" @click="openAddDialog">
        <el-icon><Plus /></el-icon>
        新增计划
      </el-button>
    </div>
    
    <el-card class="search-card">
      <el-form :inline="true" :model="searchForm">
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="全部" clearable>
            <el-option label="未开始" :value="0" />
            <el-option label="进行中" :value="1" />
            <el-option label="已完成" :value="2" />
            <el-option label="已取消" :value="3" />
          </el-select>
        </el-form-item>
        <el-form-item label="日期范围">
          <el-date-picker v-model="dateRange" type="daterange" range-separator="至" start-placeholder="开始日期" end-placeholder="结束日期" value-format="YYYY-MM-DD" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>
    
    <el-table :data="planList" border stripe v-loading="loading">
      <el-table-column prop="title" label="标题" min-width="200" />
      <el-table-column prop="planDate" label="计划日期" width="120" />
      <el-table-column label="时间" width="150">
        <template #default="{ row }">{{ row.startTime || '全天' }} ~ {{ row.endTime || '' }}</template>
      </el-table-column>
      <el-table-column prop="priority" label="优先级" width="100">
        <template #default="{ row }">
          <el-tag :type="getPriorityType(row.priority)" size="small">{{ getPriorityText(row.priority) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="status" label="状态" width="100">
        <template #default="{ row }">
          <el-tag :type="getStatusType(row.status)" size="small">{{ getStatusText(row.status) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="200" fixed="right">
        <template #default="{ row }">
          <el-button v-if="row.status !== 2" link type="primary" @click="handleComplete(row)">完成</el-button>
          <el-button link type="primary" @click="openEditDialog(row)">编辑</el-button>
          <el-button link type="danger" @click="handleDelete(row.id)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    
    <el-pagination v-model:current-page="pagination.current" v-model:page-size="pagination.size" :total="pagination.total" :page-sizes="[10, 20, 50]" layout="total, sizes, prev, pager, next, jumper" @size-change="loadData" @current-change="loadData" class="pagination" />
    
    <!-- 新增/编辑对话框 -->
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="500px">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-form-item label="标题" prop="title">
          <el-input v-model="form.title" placeholder="请输入计划标题" />
        </el-form-item>
        <el-form-item label="关联目标" prop="goalId">
          <el-select v-model="form.goalId" placeholder="请选择关联目标" clearable style="width: 100%">
            <el-option v-for="goal in goals" :key="goal.id" :label="goal.title" :value="goal.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="计划日期" prop="planDate">
          <el-date-picker v-model="form.planDate" type="date" placeholder="选择日期" value-format="YYYY-MM-DD" style="width: 100%" />
        </el-form-item>
        <el-form-item label="开始时间">
          <el-time-picker v-model="form.startTime" placeholder="开始时间" value-format="HH:mm:ss" style="width: 100%" />
        </el-form-item>
        <el-form-item label="结束时间">
          <el-time-picker v-model="form.endTime" placeholder="结束时间" value-format="HH:mm:ss" style="width: 100%" />
        </el-form-item>
        <el-form-item label="优先级" prop="priority">
          <el-radio-group v-model="form.priority">
            <el-radio :value="1">高</el-radio>
            <el-radio :value="2">中</el-radio>
            <el-radio :value="3">低</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="form.description" type="textarea" :rows="3" placeholder="请输入计划描述" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
    
    <!-- 完成计划对话框 -->
    <el-dialog v-model="completeDialogVisible" title="完成计划" width="500px">
      <el-form :model="completeForm" label-width="100px">
        <el-form-item label="学习内容">
          <el-input v-model="completeForm.content" type="textarea" :rows="3" placeholder="请输入学习内容" />
        </el-form-item>
        <el-form-item label="学习时长(分钟)">
          <el-input-number v-model="completeForm.duration" :min="1" :max="480" />
        </el-form-item>
        <el-form-item label="学习笔记">
          <el-input v-model="completeForm.notes" type="textarea" :rows="2" placeholder="请输入学习笔记" />
        </el-form-item>
        <el-form-item label="学习心得">
          <el-input v-model="completeForm.feelings" type="textarea" :rows="2" placeholder="请输入学习心得" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="completeDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="completeLoading" @click="submitComplete">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getPlanList, addPlan, updatePlan, deletePlan, completePlan } from '@/api/student'
import { getGoalList } from '@/api/student'

const loading = ref(false)
const submitLoading = ref(false)
const completeLoading = ref(false)
const planList = ref([])
const goals = ref([])
const dialogVisible = ref(false)
const completeDialogVisible = ref(false)
const isEdit = ref(false)
const formRef = ref(null)
const currentPlanId = ref(null)

const searchForm = reactive({ status: null })
const dateRange = ref([])
const pagination = reactive({ current: 1, size: 10, total: 0 })
const form = reactive({ id: null, title: '', goalId: null, planDate: '', startTime: '', endTime: '', priority: 2, description: '' })
const completeForm = reactive({ content: '', duration: 60, notes: '', feelings: '' })
const dialogTitle = ref('新增计划')

const getPriorityType = (p) => ({ 1: 'danger', 2: 'warning', 3: 'info' }[p] || 'info')
const getPriorityText = (p) => ({ 1: '高', 2: '中', 3: '低' }[p] || '中')
const getStatusType = (s) => ({ 0: 'info', 1: 'warning', 2: 'success', 3: 'danger' }[s] || 'info')
const getStatusText = (s) => ({ 0: '未开始', 1: '进行中', 2: '已完成', 3: '已取消' }[s] || '未知')

const rules = {
  title: [{ required: true, message: '请输入计划标题', trigger: 'blur' }],
  planDate: [{ required: true, message: '请选择计划日期', trigger: 'change' }]
}

const loadGoals = async () => {
  try {
    const res = await getGoalList({ pageNum: 1, pageSize: 100 })
    goals.value = res.records || []
  } catch (error) { console.error('加载目标失败:', error) }
}

const loadData = async () => {
  loading.value = true
  try {
    const params = { pageNum: pagination.current, pageSize: pagination.size, status: searchForm.status }
    if (dateRange.value && dateRange.value.length === 2) {
      params.startDate = dateRange.value[0]
      params.endDate = dateRange.value[1]
    }
    const res = await getPlanList(params)
    planList.value = res.records
    pagination.total = res.total
  } catch (error) { ElMessage.error('加载数据失败') }
  finally { loading.value = false }
}

const handleSearch = () => { pagination.current = 1; loadData() }
const resetSearch = () => { searchForm.status = null; dateRange.value = []; handleSearch() }

const openAddDialog = () => { isEdit.value = false; dialogTitle.value = '新增计划'; resetForm(); dialogVisible.value = true }
const openEditDialog = (plan) => { isEdit.value = true; dialogTitle.value = '编辑计划'; Object.assign(form, plan); dialogVisible.value = true }

const resetForm = () => {
  form.id = null; form.title = ''; form.goalId = null; form.planDate = ''; form.startTime = ''; form.endTime = ''; form.priority = 2; form.description = ''
  formRef.value?.resetFields()
}

const handleSubmit = async () => {
  await formRef.value.validate(async (valid) => {
    if (!valid) return
    submitLoading.value = true
    try {
      if (isEdit.value) await updatePlan(form.id, form)
      else await addPlan(form)
      ElMessage.success(isEdit.value ? '修改成功' : '新增成功')
      dialogVisible.value = false
      loadData()
    } catch (error) { ElMessage.error('操作失败') }
    finally { submitLoading.value = false }
  })
}

const handleComplete = (plan) => {
  currentPlanId.value = plan.id
  completeForm.content = ''
  completeForm.duration = 60
  completeForm.notes = ''
  completeForm.feelings = ''
  completeDialogVisible.value = true
}

const submitComplete = async () => {
  completeLoading.value = true
  try {
    await completePlan(currentPlanId.value, completeForm)
    ElMessage.success('计划已完成！')
    completeDialogVisible.value = false
    loadData()
  } catch (error) { ElMessage.error('操作失败') }
  finally { completeLoading.value = false }
}

const handleDelete = async (id) => {
  await ElMessageBox.confirm('确定要删除这个计划吗？', '提示', { confirmButtonText: '确定', cancelButtonText: '取消', type: 'warning' })
  try { await deletePlan(id); ElMessage.success('删除成功'); loadData() }
  catch (error) { ElMessage.error('删除失败') }
}

onMounted(() => { loadGoals(); loadData() })
</script>

<style scoped>
.study-plan { padding: 20px; }
.search-card { margin-bottom: 20px; }
.pagination { margin-top: 20px; display: flex; justify-content: flex-end; }
</style>