<template>
  <div class="shared-resource">
    <div class="page-header">
      <h2>我的资源</h2>
      <el-button type="primary" @click="openUploadDialog">
        <el-icon><Upload /></el-icon>
        上传资源
      </el-button>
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
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>
    
    <el-table :data="resourceList" border stripe v-loading="loading">
      <el-table-column prop="title" label="标题" min-width="200" />
      <el-table-column prop="fileName" label="文件名" min-width="200" />
      <el-table-column prop="fileType" label="类型" width="100" />
      <el-table-column prop="fileSize" label="大小" width="120">
        <template #default="{ row }">{{ formatFileSize(row.fileSize) }}</template>
      </el-table-column>
      <el-table-column prop="downloadCount" label="下载次数" width="100" />
      <el-table-column prop="createTime" label="上传时间" width="160" />
      <el-table-column label="操作" width="150" fixed="right">
        <template #default="{ row }">
          <el-button link type="danger" @click="handleDelete(row.id)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    
    <el-pagination v-model:current-page="pagination.current" v-model:page-size="pagination.size" :total="pagination.total" :page-sizes="[10, 20, 50]" layout="total, sizes, prev, pager, next, jumper" @size-change="loadData" @current-change="loadData" class="pagination" />
    
    <el-dialog v-model="uploadDialogVisible" title="上传资源" width="500px">
      <el-form :model="uploadForm" :rules="uploadRules" ref="uploadFormRef" label-width="100px">
        <el-form-item label="文件" prop="file">
          <el-upload ref="uploadRef" drag :auto-upload="false" :on-change="handleFileChange" :limit="1" action="#">
            <el-icon class="el-icon--upload"><upload-filled /></el-icon>
            <div class="el-upload__text">将文件拖到此处，或<em>点击上传</em></div>
            <template #tip>
              <div class="el-upload__tip">支持 pdf, doc, docx, xls, xlsx, jpg, png 格式文件</div>
            </template>
          </el-upload>
        </el-form-item>
        <el-form-item label="标题" prop="title">
          <el-input v-model="uploadForm.title" placeholder="请输入资源标题" />
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="uploadForm.description" type="textarea" :rows="3" placeholder="请输入资源描述" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="uploadDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="uploadLoading" @click="handleUpload">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getMyResources, uploadResource, deleteResource } from '@/api/student'

const loading = ref(false)
const uploadLoading = ref(false)
const uploadDialogVisible = ref(false)
const resourceList = ref([])
const uploadFormRef = ref(null)
const uploadRef = ref(null)
const selectedFile = ref(null)

const searchForm = reactive({ keyword: '', fileType: '' })
const pagination = reactive({ current: 1, size: 10, total: 0 })
const uploadForm = reactive({ title: '', description: '', file: null })

const uploadRules = {
  file: [{ required: true, message: '请选择文件', trigger: 'change' }],
  title: [{ required: true, message: '请输入资源标题', trigger: 'blur' }]
}

const formatFileSize = (bytes) => {
  if (!bytes) return '-'
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB'
  return (bytes / (1024 * 1024)).toFixed(2) + ' MB'
}

const loadData = async () => {
  loading.value = true
  try {
    const params = { pageNum: pagination.current, pageSize: pagination.size, keyword: searchForm.keyword }
    if (searchForm.fileType) params.fileType = searchForm.fileType
    const res = await getMyResources(params)
    resourceList.value = res.records
    pagination.total = res.total
  } catch (error) { ElMessage.error('加载数据失败') }
  finally { loading.value = false }
}

const handleSearch = () => { pagination.current = 1; loadData() }
const resetSearch = () => { searchForm.keyword = ''; searchForm.fileType = ''; handleSearch() }

const openUploadDialog = () => { uploadDialogVisible.value = true; setTimeout(() => uploadFormRef.value?.resetFields(), 100) }

const handleFileChange = (file) => { selectedFile.value = file.raw; uploadForm.file = file.raw }

const handleUpload = async () => {
  if (!selectedFile.value) { ElMessage.warning('请选择文件'); return }
  if (!uploadForm.title) { ElMessage.warning('请输入资源标题'); return }
  
  uploadLoading.value = true
  try {
    await uploadResource(selectedFile.value, uploadForm.title, uploadForm.description)
    ElMessage.success('上传成功')
    uploadDialogVisible.value = false
    loadData()
  } catch (error) { ElMessage.error('上传失败') }
  finally { uploadLoading.value = false; selectedFile.value = null; uploadForm.title = ''; uploadForm.description = '' }
}

const handleDelete = async (id) => {
  await ElMessageBox.confirm('确定要删除这个资源吗？', '提示', { confirmButtonText: '确定', cancelButtonText: '取消', type: 'warning' })
  try { await deleteResource(id); ElMessage.success('删除成功'); loadData() }
  catch (error) { ElMessage.error('删除失败') }
}

onMounted(() => loadData())
</script>

<style scoped>
.shared-resource { padding: 20px; }
.search-card { margin-bottom: 20px; }
.pagination { margin-top: 20px; display: flex; justify-content: flex-end; }
</style>