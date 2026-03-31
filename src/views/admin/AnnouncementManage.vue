<template>
  <div class="announcement-manage">
    <div class="page-header">
      <h2>公告管理</h2>
      <el-button type="primary" @click="openAddDialog">
        <el-icon><Plus /></el-icon>
        发布公告
      </el-button>
    </div>
    
    <el-table :data="announcementList" border stripe v-loading="loading">
      <el-table-column prop="title" label="标题" min-width="200" />
      <el-table-column prop="type" label="类型" width="100">
        <template #default="{ row }">
          <el-tag :type="row.type === 'NOTICE' ? 'danger' : 'info'">{{ row.type === 'NOTICE' ? '通知' : '资讯' }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="viewCount" label="浏览" width="100" />
      <el-table-column prop="createTime" label="发布时间" width="160" />
      <el-table-column label="操作" width="150" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" @click="openEditDialog(row)">编辑</el-button>
          <el-button link type="danger" @click="handleDelete(row.id)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    
    <el-pagination v-model:current-page="pagination.current" v-model:page-size="pagination.size" :total="pagination.total" :page-sizes="[10, 20, 50]" layout="total, sizes, prev, pager, next, jumper" @size-change="loadData" @current-change="loadData" class="pagination" />
    
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="600px">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="标题" prop="title">
          <el-input v-model="form.title" placeholder="请输入公告标题" />
        </el-form-item>
        <el-form-item label="类型" prop="type">
          <el-radio-group v-model="form.type">
            <el-radio value="NOTICE">通知</el-radio>
            <el-radio value="INFO">资讯</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="内容" prop="content">
          <el-input v-model="form.content" type="textarea" :rows="8" placeholder="请输入公告内容" />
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
import { getAnnouncementList, addAnnouncement, updateAnnouncement, deleteAnnouncement } from '@/api/admin'

const loading = ref(false)
const submitLoading = ref(false)
const announcementList = ref([])
const dialogVisible = ref(false)
const isEdit = ref(false)
const formRef = ref(null)

const pagination = reactive({ current: 1, size: 10, total: 0 })
const form = reactive({ id: null, title: '', type: 'NOTICE', content: '' })
const dialogTitle = ref('发布公告')

const rules = {
  title: [{ required: true, message: '请输入公告标题', trigger: 'blur' }],
  content: [{ required: true, message: '请输入公告内容', trigger: 'blur' }]
}

const loadData = async () => {
  loading.value = true
  try {
    const res = await getAnnouncementList({ pageNum: pagination.current, pageSize: pagination.size })
    announcementList.value = res.records
    pagination.total = res.total
  } catch (error) { ElMessage.error('加载数据失败') }
  finally { loading.value = false }
}

const openAddDialog = () => { isEdit.value = false; dialogTitle.value = '发布公告'; resetForm(); dialogVisible.value = true }
const openEditDialog = (item) => { isEdit.value = true; dialogTitle.value = '编辑公告'; Object.assign(form, item); dialogVisible.value = true }

const resetForm = () => { form.id = null; form.title = ''; form.type = 'NOTICE'; form.content = ''; formRef.value?.resetFields() }

const handleSubmit = async () => {
  await formRef.value.validate(async (valid) => {
    if (!valid) return
    submitLoading.value = true
    try {
      if (isEdit.value) await updateAnnouncement(form.id, { title: form.title, type: form.type, content: form.content })
      else await addAnnouncement({ title: form.title, type: form.type, content: form.content })
      ElMessage.success(isEdit.value ? '修改成功' : '发布成功')
      dialogVisible.value = false
      loadData()
    } catch (error) { ElMessage.error('操作失败') }
    finally { submitLoading.value = false }
  })
}

const handleDelete = async (id) => {
  await ElMessageBox.confirm('确定要删除这个公告吗？', '提示', { confirmButtonText: '确定', cancelButtonText: '取消', type: 'warning' })
  try { await deleteAnnouncement(id); ElMessage.success('删除成功'); loadData() }
  catch (error) { ElMessage.error('删除失败') }
}

onMounted(() => loadData())
</script>

<style scoped>
.announcement-manage { padding: 20px; }
.pagination { margin-top: 20px; display: flex; justify-content: flex-end; }
</style>