<template>
  <div class="profile">
    <div class="page-header">
      <h2>个人信息</h2>
    </div>
    
    <el-row :gutter="20">
      <el-col :xs="24" :md="8">
        <el-card class="avatar-card">
          <div class="avatar-wrapper">
            <el-avatar :size="120" :src="userInfo?.avatar || 'https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png'" />
            <el-button type="primary" size="small" style="margin-top: 16px">更换头像</el-button>
          </div>
          <div class="user-name">{{ userInfo?.name || userInfo?.username }}</div>
          <div class="user-role"><el-tag>{{ userInfo?.role === 'ADMIN' ? '管理员' : '学生' }}</el-tag></div>
        </el-card>
      </el-col>
      
      <el-col :xs="24" :md="16">
        <el-card>
          <template #header><span>基本信息</span></template>
          <el-form :model="form" label-width="100px">
            <el-form-item label="用户名">
              <el-input v-model="form.username" disabled />
            </el-form-item>
            <el-form-item label="姓名">
              <el-input v-model="form.name" />
            </el-form-item>
            <el-form-item label="学号">
              <el-input v-model="form.studentNo" :disabled="userRole === 'STUDENT'" />
            </el-form-item>
            <el-form-item label="邮箱">
              <el-input v-model="form.email" />
            </el-form-item>
            <el-form-item label="手机号">
              <el-input v-model="form.phone" />
            </el-form-item>
            <el-form-item label="班级">
              <el-input v-model="form.className" />
            </el-form-item>
            <el-form-item label="专业">
              <el-input v-model="form.major" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" :loading="saveLoading" @click="handleSave">保存修改</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/stores/user'
import { getCurrentUser } from '@/api/auth'

const userStore = useUserStore()
const saveLoading = ref(false)
const userRole = ref(userStore.userRole)

const form = reactive({
  username: '', name: '', studentNo: '', email: '', phone: '', className: '', major: ''
})

const userInfo = ref(null)

const loadUserInfo = async () => {
  try {
    const res = await getCurrentUser()
    userInfo.value = res
    form.username = res.username
    form.name = res.name || ''
    form.studentNo = res.studentNo || ''
    form.email = res.email || ''
    form.phone = res.phone || ''
    form.className = res.className || ''
    form.major = res.major || ''
  } catch (error) { console.error('加载用户信息失败:', error) }
}

const handleSave = async () => {
  saveLoading.value = true
  try {
    ElMessage.success('保存成功（功能开发中）')
  } catch (error) { ElMessage.error('保存失败') }
  finally { saveLoading.value = false }
}

onMounted(() => { loadUserInfo() })
</script>

<style scoped>
.profile { padding: 20px; }
.avatar-card { text-align: center; padding: 20px; }
.avatar-wrapper { display: flex; flex-direction: column; align-items: center; }
.user-name { font-size: 18px; font-weight: bold; margin-top: 16px; }
.user-role { margin-top: 8px; }
</style>