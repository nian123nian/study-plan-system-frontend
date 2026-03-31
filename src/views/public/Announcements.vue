<template>
  <div class="announcements">
    <div class="page-header">
      <h2>系统公告</h2>
    </div>
    
    <div v-for="item in announcementList" :key="item.id" class="announcement-item">
      <div class="announcement-title">
        <el-tag :type="item.type === 'NOTICE' ? 'danger' : 'info'" size="small">{{ item.type === 'NOTICE' ? '通知' : '资讯' }}</el-tag>
        <span>{{ item.title }}</span>
      </div>
      <div class="announcement-content">{{ item.content }}</div>
      <div class="announcement-footer">
        <span>发布时间：{{ formatTime(item.createTime) }}</span>
        <span>浏览：{{ item.viewCount }}</span>
      </div>
    </div>
    
    <div v-if="announcementList.length === 0" class="empty-tip">暂无公告</div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getAnnouncements } from '@/api/public'
import dayjs from 'dayjs'

const announcementList = ref([])

const formatTime = (time) => dayjs(time).format('YYYY-MM-DD HH:mm')

const loadData = async () => {
  try {
    announcementList.value = await getAnnouncements()
  } catch (error) { console.error('加载失败:', error) }
}

onMounted(() => loadData())
</script>

<style scoped>
.announcements { max-width: 1000px; margin: 0 auto; padding: 20px; }
.announcement-item { background: white; border-radius: 8px; padding: 20px; margin-bottom: 16px; box-shadow: 0 2px 4px rgba(0,0,0,0.05); }
.announcement-title { display: flex; align-items: center; gap: 12px; margin-bottom: 12px; font-size: 18px; font-weight: 500; }
.announcement-content { color: #666; line-height: 1.6; margin-bottom: 12px; }
.announcement-footer { display: flex; gap: 20px; color: #999; font-size: 12px; }
.empty-tip { text-align: center; padding: 60px; color: #999; }
</style>