<template>
  <div class="post-manage">
    <div class="page-header">
      <h2>帖子审核</h2>
      <div>
        <el-button type="danger" plain @click="batchDelete" :disabled="selectedIds.length === 0">
          <el-icon><Delete /></el-icon>
          批量删除
        </el-button>
        <el-button type="success" plain @click="batchTop" :disabled="selectedIds.length === 0">
          <el-icon><Top /></el-icon>
          批量置顶
        </el-button>
      </div>
    </div>
    
    <el-card class="search-card">
      <el-form :inline="true" :model="searchForm">
        <el-form-item label="标题">
          <el-input v-model="searchForm.title" placeholder="标题" clearable />
        </el-form-item>
        <el-form-item label="作者">
          <el-input v-model="searchForm.author" placeholder="作者" clearable />
        </el-form-item>
        <el-form-item label="分类">
          <el-select v-model="searchForm.category" placeholder="全部" clearable>
            <el-option label="学习心得" value="学习心得" />
            <el-option label="技术分享" value="技术分享" />
            <el-option label="求助" value="求助" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="loadData">搜索</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>
    
    <el-table :data="postList" border stripe v-loading="loading" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" />
      <el-table-column prop="title" label="标题" min-width="200" />
      <el-table-column prop="authorName" label="作者" width="120" />
      <el-table-column prop="category" label="分类" width="100" />
      <el-table-column prop="viewCount" label="浏览" width="80" />
      <el-table-column prop="likeCount" label="点赞" width="80" />
      <el-table-column prop="isTop" label="置顶" width="80">
        <template #default="{ row }">
          <el-tag :type="row.isTop ? 'success' : 'info'" size="small">{{ row.isTop ? '是' : '否' }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="createTime" label="发布时间" width="160" />
      <el-table-column label="操作" width="150" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" @click="toggleTop(row)">{{ row.isTop ? '取消置顶' : '置顶' }}</el-button>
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
import { getPostList, batchDeletePosts, batchTopPosts } from '@/api/admin'

const loading = ref(false)
const postList = ref([])
const selectedIds = ref([])

const searchForm = reactive({ title: '', author: '', category: '' })
const pagination = reactive({ current: 1, size: 10, total: 0 })

const loadData = async () => {
  loading.value = true
  try {
    const params = { pageNum: pagination.current, pageSize: pagination.size }
    if (searchForm.title) params.title = searchForm.title
    if (searchForm.author) params.author = searchForm.author
    if (searchForm.category) params.category = searchForm.category
    const res = await getPostList(params)
    postList.value = res.records
    pagination.total = res.total
  } catch (error) { ElMessage.error('加载数据失败') }
  finally { loading.value = false }
}

const resetSearch = () => { searchForm.title = ''; searchForm.author = ''; searchForm.category = ''; loadData() }
const handleSelectionChange = (selection) => { selectedIds.value = selection.map(item => item.id) }

const handleDelete = async (id) => {
  await ElMessageBox.confirm('确定要删除这个帖子吗？', '提示', { confirmButtonText: '确定', cancelButtonText: '取消', type: 'warning' })
  try { await batchDeletePosts([id]); ElMessage.success('删除成功'); loadData() }
  catch (error) { ElMessage.error('删除失败') }
}

const batchDelete = async () => {
  await ElMessageBox.confirm(`确定要删除选中的 ${selectedIds.value.length} 个帖子吗？`, '提示', { confirmButtonText: '确定', cancelButtonText: '取消', type: 'warning' })
  try { await batchDeletePosts(selectedIds.value); ElMessage.success('删除成功'); loadData() }
  catch (error) { ElMessage.error('删除失败') }
}

const toggleTop = async (post) => {
  try { await batchTopPosts([post.id], post.isTop ? 0 : 1); ElMessage.success(post.isTop ? '已取消置顶' : '已置顶'); loadData() }
  catch (error) { ElMessage.error('操作失败') }
}

const batchTop = async () => {
  await ElMessageBox.confirm(`确定要将选中的 ${selectedIds.value.length} 个帖子置顶吗？`, '提示', { confirmButtonText: '确定', cancelButtonText: '取消' })
  try { await batchTopPosts(selectedIds.value, 1); ElMessage.success('置顶成功'); loadData() }
  catch (error) { ElMessage.error('操作失败') }
}

onMounted(() => loadData())
</script>

<style scoped>
.post-manage { padding: 20px; }
.search-card { margin-bottom: 20px; }
.pagination { margin-top: 20px; display: flex; justify-content: flex-end; }
</style>