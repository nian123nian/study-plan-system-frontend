<template>
  <div class="post-center">
    <div class="page-header">
      <h2>帖子中心</h2>
      <el-button type="primary" @click="goToMyPosts">
        <el-icon><Edit /></el-icon>
        发布帖子
      </el-button>
    </div>
    
    <el-card class="search-card">
      <el-form :inline="true" :model="searchForm">
        <el-form-item label="分类">
          <el-select v-model="searchForm.category" placeholder="全部" clearable>
            <el-option label="学习心得" value="学习心得" />
            <el-option label="技术分享" value="技术分享" />
            <el-option label="求助" value="求助" />
            <el-option label="学习打卡" value="学习打卡" />
          </el-select>
        </el-form-item>
        <el-form-item label="关键词">
          <el-input v-model="searchForm.keyword" placeholder="标题关键词" clearable />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="loadData">搜索</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>
    
    <div v-for="post in postList" :key="post.id" class="post-item">
      <div class="post-header">
        <div class="post-author">
          <el-avatar :size="40" :src="post.authorAvatar" />
          <div class="author-info">
            <span class="author-name">{{ post.authorName }}</span>
            <span class="post-time">{{ formatTime(post.createTime) }}</span>
          </div>
        </div>
        <el-tag :type="getCategoryType(post.category)" size="small">{{ post.category }}</el-tag>
      </div>
      <div class="post-content" @click="goToDetail(post.id)">
        <h3>{{ post.title }}</h3>
        <p>{{ truncateContent(post.content) }}</p>
      </div>
      <div class="post-footer">
        <span><el-icon><View /></el-icon> {{ post.viewCount }}</span>
        <span><el-icon><ChatDotRound /></el-icon> {{ post.commentCount || 0 }}</span>
        <span><el-icon><Star /></el-icon> {{ post.likeCount }}</span>
      </div>
    </div>
    
    <el-pagination v-model:current-page="pagination.current" v-model:page-size="pagination.size" :total="pagination.total" :page-sizes="[10, 20, 30]" layout="total, sizes, prev, pager, next, jumper" @size-change="loadData" @current-change="loadData" class="pagination" />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getPostList } from '@/api/public'
import dayjs from 'dayjs'

const router = useRouter()
const loading = ref(false)
const postList = ref([])

const searchForm = reactive({ category: '', keyword: '' })
const pagination = reactive({ current: 1, size: 10, total: 0 })

const getCategoryType = (category) => {
  const map = { '学习心得': 'success', '技术分享': 'primary', '求助': 'danger', '学习打卡': 'warning' }
  return map[category] || 'info'
}

const formatTime = (time) => dayjs(time).format('YYYY-MM-DD HH:mm')
const truncateContent = (content) => content?.length > 150 ? content.substring(0, 150) + '...' : content

const loadData = async () => {
  loading.value = true
  try {
    const params = { pageNum: pagination.current, pageSize: pagination.size }
    if (searchForm.category) params.category = searchForm.category
    if (searchForm.keyword) params.keyword = searchForm.keyword
    const res = await getPostList(params)
    postList.value = res.records
    pagination.total = res.total
  } catch (error) { console.error('加载失败:', error) }
  finally { loading.value = false }
}

const resetSearch = () => { searchForm.category = ''; searchForm.keyword = ''; loadData() }
const goToDetail = (id) => router.push(`/posts/${id}`)
const goToMyPosts = () => router.push('/student/my-posts')

onMounted(() => loadData())
</script>

<style scoped>
.post-center { padding: 20px; }
.search-card { margin-bottom: 20px; }
.post-item { background: white; border-radius: 8px; padding: 20px; margin-bottom: 16px; box-shadow: 0 2px 4px rgba(0,0,0,0.05); transition: box-shadow 0.3s; }
.post-item:hover { box-shadow: 0 4px 12px rgba(0,0,0,0.1); }
.post-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 16px; }
.post-author { display: flex; gap: 12px; }
.author-info { display: flex; flex-direction: column; }
.author-name { font-weight: 600; color: #333; }
.post-time { font-size: 12px; color: #999; }
.post-content { cursor: pointer; margin-bottom: 16px; }
.post-content h3 { margin: 0 0 8px 0; font-size: 18px; color: #333; }
.post-content p { margin: 0; color: #666; line-height: 1.5; }
.post-footer { display: flex; gap: 20px; color: #999; font-size: 13px; }
.post-footer span { display: flex; align-items: center; gap: 4px; cursor: pointer; }
.pagination { margin-top: 20px; display: flex; justify-content: flex-end; }
</style>