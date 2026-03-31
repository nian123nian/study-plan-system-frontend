<template>
  <div class="resource-list">
    <div class="page-header">
      <h2>共享资源</h2>
    </div>
    
    <el-card class="search-card">
      <el-form :inline="true" :model="searchForm">
        <el-form-item label="关键词">
          <el-input v-model="searchForm.keyword" placeholder="标题关键词" clearable />
        </el-form-item>
        <el-form-item label="文件类型">
          <el-select v-model="searchForm.fileType" placeholder="全部" clearable>
            <el-option label="PDF" value="pdf" />
            <el-option label="Word" value="doc,docx" />
            <el-option label="Excel" value="xls,xlsx" />
            <el-option label="图片" value="jpg,jpeg,png,gif" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="loadData">搜索</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>
    
    <el-row :gutter="20">
      <el-col v-for="item in resourceList" :key="item.id" :xs="24" :sm="12" :md="8" :lg="6">
        <el-card class="resource-card" @click="download(item.id)">
          <div class="resource-icon">
            <el-icon :size="40"><component :is="getFileIcon(item.fileType)" /></el-icon>
          </div>
          <div class="resource-title">{{ item.title }}</div>
          <div class="resource-info">
            <span>{{ item.fileName }}</span>
            <span>{{ formatFileSize(item.fileSize) }}</span>
          </div>
          <div class="resource-footer">
            <span><el-icon><User /></el-icon> {{ item.studentName }}</span>
            <span><el-icon><Download /></el-icon> {{ item.downloadCount }}</span>
          </div>
        </el-card>
      </el-col>
    </el-row>
    
    <el-pagination v-model:current-page="pagination.current" v-model:page-size="pagination.size" :total="pagination.total" :page-sizes="[12, 24, 36]" layout="total, sizes, prev, pager, next, jumper" @size-change="loadData" @current-change="loadData" class="pagination" />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { getResourceList, downloadResource } from '@/api/public'

const loading = ref(false)
const resourceList = ref([])

const searchForm = reactive({ keyword: '', fileType: '' })
const pagination = reactive({ current: 1, size: 12, total: 0 })

const getFileIcon = (type) => {
  if (type === 'pdf') return 'Document'
  if (['doc', 'docx'].includes(type)) return 'Document'
  if (['xls', 'xlsx'].includes(type)) return 'Document'
  if (['jpg', 'jpeg', 'png', 'gif'].includes(type)) return 'Picture'
  return 'FolderOpened'
}

const formatFileSize = (bytes) => {
  if (!bytes) return '-'
  if (bytes < 1024) return bytes + 'B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + 'KB'
  return (bytes / (1024 * 1024)).toFixed(2) + 'MB'
}

const loadData = async () => {
  loading.value = true
  try {
    const params = { pageNum: pagination.current, pageSize: pagination.size }
    if (searchForm.keyword) params.keyword = searchForm.keyword
    if (searchForm.fileType) params.fileType = searchForm.fileType
    const res = await getResourceList(params)
    resourceList.value = res.records
    pagination.total = res.total
  } catch (error) { console.error('加载失败:', error) }
  finally { loading.value = false }
}

const resetSearch = () => { searchForm.keyword = ''; searchForm.fileType = ''; loadData() }

const download = async (id) => {
  try {
    const blob = await downloadResource(id)
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = ''
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    ElMessage.success('下载已开始')
  } catch (error) { ElMessage.error('下载失败') }
}

onMounted(() => loadData())
</script>

<style scoped>
.resource-list { padding: 20px; }
.search-card { margin-bottom: 20px; }
.resource-card { margin-bottom: 20px; cursor: pointer; transition: transform 0.3s; text-align: center; }
.resource-card:hover { transform: translateY(-4px); }
.resource-icon { padding: 20px 0 10px; color: #409EFF; }
.resource-title { font-weight: 600; margin-bottom: 8px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.resource-info { color: #999; font-size: 12px; margin-bottom: 12px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.resource-footer { display: flex; justify-content: space-between; color: #999; font-size: 12px; border-top: 1px solid #eee; padding-top: 12px; margin-top: 8px; }
.pagination { margin-top: 20px; display: flex; justify-content: flex-end; }
</style>