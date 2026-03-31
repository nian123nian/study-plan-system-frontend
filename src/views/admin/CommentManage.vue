<template>
  <div class="comment-manage">
    <div class="page-header">
      <h2>评论管理</h2>
      <el-button type="danger" plain @click="batchDelete" :disabled="selectedIds.length === 0">
        <el-icon><Delete /></el-icon>
        批量删除
      </el-button>
    </div>
    
    <el-card class="search-card">
      <el-form :inline="true" :model="searchForm">
        <el-form-item label="内容">
          <el-input v-model="searchForm.content" placeholder="评论内容" clearable />
        </el-form-item>
        <el-form-item label="帖子标题">
          <el-input v-model="searchForm.postTitle" placeholder="帖子标题" clearable />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="loadData">搜索</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>
    
    <el-table :data="commentList" border stripe v-loading="loading" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" />
      <el-table-column prop="content" label="评论内容" min-width="250" show-overflow-tooltip />
      <el-table-column prop="studentName" label="评论人" width="120" />
      <el-table-column prop="postTitle" label="所属帖子" min-width="200" show-overflow-tooltip />
      <el-table-column prop="likeCount" label="点赞数" width="80" />
      <el-table-column prop="createTime" label="评论时间" width="160" />
      <el-table-column label="操作" width="100" fixed="right">
        <template #default="{ row }">
          <el-button link type="danger" @click="handleDelete(row.id)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    
    <el-pagination v-model:current-page="pagination.current" v-model:page-size="pagination.size" :total="pagination.total" :page-sizes="[10, 20, 50]" layout="total, sizes, prev, pager, next, jumper" @size-change="loadData" @current-change="loadData" class="pagination" />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getCommentList, batchDeleteComments } from '@/api/admin'

const loading = ref(false)
const commentList = ref([])
const selectedIds = ref([])

const searchForm = reactive({ content: '', postTitle: '' })
const pagination = reactive({ current: 1, size: 10, total: 0 })

const loadData = async () => {
  loading.value = true
  try {
    const params = { pageNum: pagination.current, pageSize: pagination.size }
    if (searchForm.content) params.content = searchForm.content
    if (searchForm.postTitle) params.postTitle = searchForm.postTitle
    const res = await getCommentList(params)
    commentList.value = res.records
    pagination.total = res.total
  } catch (error) { ElMessage.error('加载数据失败') }
  finally { loading.value = false }
}

const resetSearch = () => { searchForm.content = ''; searchForm.postTitle = ''; loadData() }
const handleSelectionChange = (selection) => { selectedIds.value = selection.map(item => item.id) }

const handleDelete = async (id) => {
  await ElMessageBox.confirm('确定要删除这个评论吗？', '提示', { confirmButtonText: '确定', cancelButtonText: '取消', type: 'warning' })
  try { await batchDeleteComments([id]); ElMessage.success('删除成功'); loadData() }
  catch (error) { ElMessage.error('删除失败') }
}

const batchDelete = async () => {
  await ElMessageBox.confirm(`确定要删除选中的 ${selectedIds.value.length} 个评论吗？`, '提示', { confirmButtonText: '确定', cancelButtonText: '取消', type: 'warning' })
  try { await batchDeleteComments(selectedIds.value); ElMessage.success('删除成功'); loadData() }
  catch (error) { ElMessage.error('删除失败') }
}

onMounted(() => loadData())
</script>

<style scoped>
.comment-manage { padding: 20px; }
.search-card { margin-bottom: 20px; }
.pagination { margin-top: 20px; display: flex; justify-content: flex-end; }
</style>