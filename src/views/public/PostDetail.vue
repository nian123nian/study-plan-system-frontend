<template>
  <div class="post-detail">
    <el-card v-loading="loading">
      <div class="post-header">
        <h1>{{ post.title }}</h1>
        <div class="post-meta">
          <span><el-icon><User /></el-icon> {{ post.authorName }}</span>
          <span><el-icon><Calendar /></el-icon> {{ formatTime(post.createTime) }}</span>
          <span><el-icon><View /></el-icon> {{ post.viewCount }} 浏览</span>
          <span><el-icon><Star /></el-icon> {{ post.likeCount }} 点赞</span>
          <el-tag :type="getCategoryType(post.category)" size="small">{{ post.category }}</el-tag>
        </div>
      </div>
      
      <div class="post-content">{{ post.content }}</div>
      
      <div class="post-actions">
        <el-button @click="handleLike" :type="hasLiked ? 'primary' : 'default'">
          <el-icon><Star /></el-icon> 点赞
        </el-button>
      </div>
    </el-card>
    
    <el-card class="comment-section">
      <template #header>
        <span>评论 ({{ comments.length }})</span>
      </template>
      
      <div class="comment-input">
        <el-avatar :size="32" />
        <el-input v-model="newComment" type="textarea" :rows="3" placeholder="发表评论..." />
        <el-button type="primary" :loading="commentLoading" @click="submitComment">发表评论</el-button>
      </div>
      
      <div class="comment-list">
        <div v-for="comment in comments" :key="comment.id" class="comment-item">
          <el-avatar :size="36" :src="comment.studentAvatar" />
          <div class="comment-content">
            <div class="comment-user">
              <span class="user-name">{{ comment.studentName }}</span>
              <span class="comment-time">{{ formatTime(comment.createTime) }}</span>
            </div>
            <div class="comment-text">{{ comment.content }}</div>
            <div class="comment-actions">
              <el-button link @click="replyTo(comment)">回复</el-button>
              <el-button link @click="handleLikeComment(comment.id)">
                <el-icon><Star /></el-icon> {{ comment.likeCount }}
              </el-button>
            </div>
            
            <div v-if="comment.replies && comment.replies.length" class="reply-list">
              <div v-for="reply in comment.replies" :key="reply.id" class="reply-item">
                <span class="reply-user">{{ reply.studentName }}：</span>
                <span class="reply-text">{{ reply.content }}</span>
              </div>
            </div>
          </div>
        </div>
        <div v-if="comments.length === 0" class="empty-tip">暂无评论，快来抢沙发吧~</div>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { getPostDetail, getComments, addComment, likeComment as apiLikeComment } from '@/api/public'
import dayjs from 'dayjs'

const route = useRoute()
const postId = route.params.id

const loading = ref(false)
const commentLoading = ref(false)
const post = ref({})
const comments = ref([])
const newComment = ref('')
const replyTarget = ref(null)
const hasLiked = ref(false)

const getCategoryType = (c) => ({ '学习心得': 'success', '技术分享': 'primary', '求助': 'danger', '学习打卡': 'warning' }[c] || 'info')
const formatTime = (t) => dayjs(t).format('YYYY-MM-DD HH:mm')

const loadData = async () => {
  loading.value = true
  try {
    post.value = await getPostDetail(postId)
    comments.value = await getComments(postId)
  } catch (error) { 
    console.error('加载失败:', error) 
  }
  finally { loading.value = false }
}

const handleLike = async () => { 
  ElMessage.info('点赞功能开发中') 
}

const handleLikeComment = async (id) => {
  try {
    await apiLikeComment(id)
    ElMessage.success('点赞成功')
    await loadData()
  } catch (error) {
    ElMessage.error('点赞失败')
  }
}

const replyTo = (comment) => {
  replyTarget.value = comment
  newComment.value = `@${comment.studentName} `
}

const submitComment = async () => {
  if (!newComment.value.trim()) { 
    ElMessage.warning('请输入评论内容')
    return 
  }
  
  const token = localStorage.getItem('token')
  if (!token) { 
    ElMessage.warning('请先登录')
    return 
  }
  
  commentLoading.value = true
  try {
    await addComment({ 
      postId, 
      content: newComment.value, 
      parentId: replyTarget.value?.id || null 
    })
    ElMessage.success('评论成功')
    newComment.value = ''
    replyTarget.value = null
    await loadData()
  } catch (error) { 
    ElMessage.error('评论失败') 
  }
  finally { commentLoading.value = false }
}

onMounted(() => loadData())
</script>

<style scoped>
.post-detail { max-width: 1000px; margin: 0 auto; padding: 20px; }
.post-header { border-bottom: 1px solid #eee; padding-bottom: 16px; margin-bottom: 20px; }
.post-header h1 { margin: 0 0 12px 0; }
.post-meta { display: flex; gap: 16px; color: #999; font-size: 14px; align-items: center; flex-wrap: wrap; }
.post-content { font-size: 16px; line-height: 1.8; color: #333; min-height: 300px; }
.post-actions { margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee; }
.comment-section { margin-top: 20px; }
.comment-input { display: flex; gap: 12px; margin-bottom: 30px; flex-wrap: wrap; }
.comment-input .el-textarea { flex: 1; }
.comment-list { margin-top: 20px; }
.comment-item { display: flex; gap: 12px; padding: 16px 0; border-bottom: 1px solid #f0f0f0; }
.comment-content { flex: 1; }
.comment-user { margin-bottom: 8px; }
.user-name { font-weight: 600; color: #333; margin-right: 12px; }
.comment-time { font-size: 12px; color: #999; }
.comment-text { margin-bottom: 8px; color: #333; }
.comment-actions { display: flex; gap: 16px; }
.reply-list { margin-top: 12px; padding-left: 20px; border-left: 2px solid #e6f7ff; background: #fafafa; border-radius: 4px; }
.reply-item { padding: 8px 12px; font-size: 14px; }
.reply-user { color: #409EFF; font-weight: 500; }
.empty-tip { text-align: center; padding: 40px; color: #999; }
</style>