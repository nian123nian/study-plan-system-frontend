<template>
  <div class="study-goal">
    <div class="page-header">
      <h2>学习目标</h2>
      <el-button type="primary" @click="openAddDialog">
        <el-icon><Plus /></el-icon>
        新增目标
      </el-button>
    </div>
    
    <el-card class="search-card">
      <el-form :inline="true" :model="searchForm">
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="全部" clearable>
            <el-option label="进行中" :value="0" />
            <el-option label="已完成" :value="1" />
            <el-option label="已过期" :value="2" />
          </el-select>
        </el-form-item>
        <el-form-item label="关键词">
          <el-input v-model="searchForm.keyword" placeholder="标题关键词" clearable />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>
    
    <el-row :gutter="20">
      <el-col v-for="goal in goalList" :key="goal.id" :xs="24" :sm="12" :md="8" :lg="6">
        <el-card class="goal-card">
          <div class="goal-header">
            <h3>{{ goal.title }}</h3>
            <el-tag :type="getStatusType(goal.status)" size="small">{{ getStatusText(goal.status) }}</el-tag>
          </div>
          <p class="goal-description">{{ goal.description || '暂无描述' }}</p>
          <div class="goal-date">
            <el-icon><Calendar /></el-icon>
            {{ formatDate(goal.startDate) }} ~ {{ formatDate(goal.endDate) }}
          </div>
          <div class="goal-progress">
            <span>进度</span>
            <el-progress :percentage="goal.progress" :stroke-width="8" />
          </div>
          <div class="goal-actions">
            <el-button link type="primary" @click="openEditDialog(goal)">编辑</el-button>
            <el-button link type="danger" @click="handleDelete(goal.id)">删除</el-button>
          </div>
        </el-card>
      </el-col>
    </el-row>
    
    <el-pagination v-model:current-page="pagination.current" v-model:page-size="pagination.size" :total="pagination.total" :page-sizes="[8, 12, 16, 24]" layout="total, sizes, prev, pager, next, jumper" @size-change="loadData" @current-change="loadData" class="pagination" />
    
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="500px">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-form-item label="标题" prop="title">
          <el-input v-model="form.title" placeholder="请输入目标标题" />
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input v-model="form.description" type="textarea" :rows="3" placeholder="请输入目标描述" />
        </el-form-item>
        <el-form-item label="开始日期" prop="startDate">
          <el-date-picker v-model="form.startDate" type="date" placeholder="选择开始日期" value-format="YYYY-MM-DD" style="width: 100%" />
        </el-form-item>
        <el-form-item label="结束日期" prop="endDate">
          <el-date-picker v-model="form.endDate" type="date" placeholder="选择结束日期" value-format="YYYY-MM-DD" style="width: 100%" />
        </el-form-item>
        <el-form-item v-if="isEdit" label="进度" prop="progress">
          <el-slider v-model="form.progress" :format-tooltip="(val) => `${val}%`" />
        </el-form-item>
        <el-form-item v-if="isEdit" label="状态" prop="status">
          <el-select v-model="form.status" placeholder="请选择状态" style="width: 100%">
            <el-option label="进行中" :value="0" />
            <el-option label="已完成" :value="1" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getGoalList, addGoal, updateGoal, deleteGoal } from '@/api/student'
import dayjs from 'dayjs'

const loading = ref(false)
const submitLoading = ref(false)
const goalList = ref([])
const dialogVisible = ref(false)
const isEdit = ref(false)
const formRef = ref(null)

const searchForm = reactive({ status: null, keyword: '' })
const pagination = reactive({ current: 1, size: 12, total: 0 })
const form = reactive({ id: null, title: '', description: '', startDate: '', endDate: '', status: 0, progress: 0 })
const dialogTitle = ref('新增目标')

const rules = {
  title: [{ required: true, message: '请输入目标标题', trigger: 'blur' }],
  startDate: [{ required: true, message: '请选择开始日期', trigger: 'change' }],
  endDate: [{ required: true, message: '请选择结束日期', trigger: 'change' }]
}

const getStatusType = (status) => ({ 0: 'warning', 1: 'success', 2: 'info' }[status] || 'info')
const getStatusText = (status) => ({ 0: '进行中', 1: '已完成', 2: '已过期' }[status] || '未知')
const formatDate = (date) => dayjs(date).format('YYYY-MM-DD')

const loadData = async () => {
  loading.value = true
  try {
    const res = await getGoalList({ pageNum: pagination.current, pageSize: pagination.size, status: searchForm.status, keyword: searchForm.keyword })
    goalList.value = res.records
    pagination.total = res.total
  } catch (error) { ElMessage.error('加载数据失败') }
  finally { loading.value = false }
}

const handleSearch = () => { pagination.current = 1; loadData() }
const resetSearch = () => { searchForm.status = null; searchForm.keyword = ''; handleSearch() }

const openAddDialog = () => { isEdit.value = false; dialogTitle.value = '新增目标'; resetForm(); dialogVisible.value = true }
const openEditDialog = (goal) => { isEdit.value = true; dialogTitle.value = '编辑目标'; Object.assign(form, goal); dialogVisible.value = true }

const resetForm = () => {
  form.id = null; form.title = ''; form.description = ''; form.startDate = ''; form.endDate = ''; form.status = 0; form.progress = 0
  formRef.value?.resetFields()
}

const handleSubmit = async () => {
  await formRef.value.validate(async (valid) => {
    if (!valid) return
    submitLoading.value = true
    try {
      if (isEdit.value) await updateGoal(form.id, { title: form.title, description: form.description, startDate: form.startDate, endDate: form.endDate, status: form.status, progress: form.progress })
      else await addGoal({ title: form.title, description: form.description, startDate: form.startDate, endDate: form.endDate })
      ElMessage.success(isEdit.value ? '修改成功' : '新增成功')
      dialogVisible.value = false
      loadData()
    } catch (error) { ElMessage.error('操作失败') }
    finally { submitLoading.value = false }
  })
}

const handleDelete = async (id) => {
  await ElMessageBox.confirm('确定要删除这个目标吗？', '提示', { confirmButtonText: '确定', cancelButtonText: '取消', type: 'warning' })
  try { await deleteGoal(id); ElMessage.success('删除成功'); loadData() }
  catch (error) { ElMessage.error('删除失败') }
}

onMounted(() => loadData())
</script>

<style scoped>
.study-goal { padding: 20px; }
.search-card { margin-bottom: 20px; }
.goal-card { margin-bottom: 20px; transition: transform 0.3s; cursor: pointer; }
.goal-card:hover { transform: translateY(-4px); }
.goal-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
.goal-header h3 { margin: 0; font-size: 18px; }
.goal-description { color: #666; font-size: 14px; margin: 12px 0; min-height: 42px; }
.goal-date { color: #999; font-size: 12px; margin-bottom: 12px; display: flex; align-items: center; gap: 4px; }
.goal-progress { margin: 12px 0; }
.goal-actions { display: flex; justify-content: flex-end; gap: 12px; margin-top: 12px; }
.pagination { margin-top: 20px; display: flex; justify-content: flex-end; }
</style>