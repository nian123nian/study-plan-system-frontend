<template>
  <router-view />
</template>

<script setup>
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()

// 如果有 token，获取用户信息
if (localStorage.getItem('token') && !userStore.userInfo) {
  userStore.getUserInfo()
}
</script>